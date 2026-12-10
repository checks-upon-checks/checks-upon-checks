#!/usr/bin/env node
// grok-result.mjs - the /grokbot-x-research result parser and checks. Node 18+ stdlib only, one file.
// Runs on Windows, macOS and Linux.
//
//   node grok-result.mjs home                      (creates the state folder if absent; prints its paths as JSON)
//   node grok-result.mjs parse <reply.md> --out <result.json> [--seen <seen.jsonl>] [--drop-hosts <file | h1,h2>]
//   node grok-result.mjs plan <result.json> [--drop-hosts <file | h1,h2>]
//   node grok-result.mjs fetch <url> <run-folder> --group <name> [--drop-hosts <file>]   (one paced fetch; see "fetch")
//   node grok-result.mjs quotes <quotes.json> <run-folder>      (each item: {"rank", "url", "quote"})
//   node grok-result.mjs seen-add <result.json> <seen.jsonl>
//   node grok-result.mjs --self-test
//
// State folder: $GROKBOT_HOME if set, otherwise <your home folder>/grokbot-x-research. `home` creates it with an
// empty seen.jsonl, an empty dropped-hosts.txt and a runs/ folder, and never overwrites a file that exists.
//
// Failure posture: FAIL-CLOSED. A reply with no JSON block, more than one, unparseable JSON, a schema_version
// other than SCHEMA, or no rows array is REFUSED (exit 3) and nothing is written. A row whose shape is wrong is kept
// and marked SHAPE_ERROR (exit 4 when any row has one), never silently dropped. An unreadable file exits 2.
// The parser trusts nothing Grok says about its own checks: every flag below is derived here from the fields.
//
// LIMITS (pinned in the self-test as LIMIT cases): it does not fetch anything; it does not decide whether a claim is
// true (only a checker reading the saved page does); `quotes` matches whitespace-normalised substrings only, so a
// quote reworded on the page is a MISS even when it means the same thing; text outside the JSON block is warned
// about, not refused.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// grokbot/2 (2026-12-07, from Grok's feedback on the first run): adds row fields found_by, found_via, fit, poster_role,
// primary_updated, claims[].limits; evidence may be an array; read_depth may say "snippet". grokbot/1 replies still parse.
export const SCHEMA = 'grokbot/2';
const ACCEPTED = ['grokbot/1', 'grokbot/2'];
const FIT = ['direct', 'adjacent', 'off'];
const ROLES = ['author', 'summarizer', 'unknown'];
const KINDS = ['paper', 'code', 'model_card', 'dataset', 'write_up', 'docs', 'x_only'];
// 'docs' added 2026-12-08 (a CHANGELOG row with primary_kind docs was a SHAPE_ERROR and went unchecked).
const EVIDENCE = ['code', 'numbers', 'write_up', 'docs', 'opinion'];
const CONF = ['high', 'medium', 'low'];
const NEVER_FETCH = ['x.com', 'twitter.com', 'mobile.twitter.com'];
const QUALIFIER_RE = /held[- ]out|out[- ]of[- ]sample|pre-?registered|independent(ly)?|blind(ed)?|third[- ]party/i;
const FILE_CLAIM_RE = /\b(eval|evaluation|harness|benchmark|scorer|test set|results? file|script)\b/i;

export class Refusal extends Error { constructor(code, msg) { super(msg); this.code = code; } }

// ---------- URL normalisation ----------
export function normUrl(u) {
  if (typeof u !== 'string' || !u.trim()) return { url: null, version: null };
  let s = u.trim();
  let url;
  try { url = new URL(s); } catch { return { url: s, version: null, bad: true }; }
  url.hash = '';
  for (const k of [...url.searchParams.keys()]) if (/^utm_|^s$|^t$|^ref$/.test(k)) url.searchParams.delete(k);
  let host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'twitter.com' || host === 'mobile.twitter.com' || host === 'x.com') {
    const m = url.pathname.match(/^\/([^/]+)\/status(?:es)?\/(\d+)/);
    return { url: m ? `https://x.com/${m[1]}/status/${m[2]}` : `https://x.com${url.pathname.replace(/\/$/, '')}`, version: null };
  }
  if (host === 'arxiv.org' || host === 'export.arxiv.org') {
    const m = url.pathname.match(/^\/(?:abs|pdf|html)\/([a-z\-.]*\/?\d{4}\.\d{4,5}|[a-z\-]+\/\d{7})(v\d+)?(?:\.pdf)?\/?$/i);
    if (m) return { url: `https://arxiv.org/abs/${m[1]}`, version: m[2] || null };
  }
  const p = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : '';
  const q = url.searchParams.toString();
  return { url: `https://${url.hostname.toLowerCase()}${p}${q ? '?' + q : ''}`, version: null };
}
export const hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return null; } };

// ---------- extraction ----------
// A bare object (no fence) is accepted only when the WHOLE reply is one JSON object carrying schema_version: a paste from
// the Grok app drops the fence (four of four replies on 2026-12-08). Prose around a bare object,
// or a bare object with no schema_version, is still refused.
export function extractBlock(text) {
  const re = /```json[^\n]*\n([\s\S]*?)\n```/g;
  const blocks = [...text.matchAll(re)];
  if (blocks.length === 0) {
    const whole = text.replace(/^﻿/, '').trim();
    if (whole.startsWith('{') && whole.endsWith('}')) {
      let obj = null;
      try { obj = JSON.parse(whole); } catch { obj = null; }
      if (obj && typeof obj === 'object' && !Array.isArray(obj) && 'schema_version' in obj) return { obj, outside: '', bare: true };
    }
    throw new Refusal(3, 'REFUSED: no fenced ```json block in the reply, and the reply is not one bare JSON object with schema_version');
  }
  if (blocks.length > 1) throw new Refusal(3, `REFUSED: ${blocks.length} fenced json blocks; the format asks for exactly one`);
  const b = blocks[0];
  const outside = (text.slice(0, b.index) + text.slice(b.index + b[0].length)).trim();
  let obj;
  try { obj = JSON.parse(b[1]); } catch (e) { throw new Refusal(3, 'REFUSED: the json block does not parse'); }
  return { obj, outside };
}

// ---------- validation ----------
const isStr = (v) => typeof v === 'string';
const isArr = Array.isArray;
const evList = (v) => (isArr(v) ? v : [v]);
function rowErrors(r, ver) {
  const e = [];
  if (ver === 'grokbot/2') {
    if (!isStr(r.found_by) || !r.found_by.trim()) e.push('found_by missing (the search that found the row)');
    if (!r.fit || !FIT.includes(r.fit.level) || !isStr(r.fit.reason)) e.push(`fit must be {level: ${FIT.join('/')}, reason}`);
    if (r.poster_role !== undefined && !ROLES.includes(r.poster_role)) e.push(`poster_role not one of ${ROLES.join('/')}`);
  }
  if (!Number.isInteger(r.rank)) e.push('rank not an integer');
  if (!isArr(r.problem_ids) || !r.problem_ids.every(Number.isInteger)) e.push('problem_ids not an integer array');
  if (!isStr(r.title) || !r.title.trim()) e.push('title missing');
  if (!KINDS.includes(r.primary_kind)) e.push(`primary_kind not one of ${KINDS.join('/')}`);
  if (r.primary_kind !== 'x_only' && (!isStr(r.primary_url) || !r.primary_url.trim())) e.push('primary_url missing (only x_only rows may lack one)');
  if (typeof r.opened_primary !== 'boolean') e.push('opened_primary not true/false');
  if (!isArr(r.read_depth)) e.push('read_depth not an array');
  if (evList(r.evidence).length === 0 || !evList(r.evidence).every((x) => EVIDENCE.includes(x))) e.push(`evidence not one (or a list) of ${EVIDENCE.join('/')}`);
  if (!CONF.includes(r.confidence)) e.push(`confidence not one of ${CONF.join('/')}`);
  if (!isArr(r.status_flags)) e.push('status_flags not an array');
  if (!isArr(r.claims)) e.push('claims not an array');
  else r.claims.forEach((c, i) => {
    if (!c || !isStr(c.text) || !c.text.trim()) e.push(`claims[${i}].text empty`);
    if (!c || !isStr(c.where)) e.push(`claims[${i}].where missing`);
    if (c && c.qualifiers !== undefined && !isArr(c.qualifiers)) e.push(`claims[${i}].qualifiers not an array`);
    if (c && c.limits !== undefined && !isArr(c.limits)) e.push(`claims[${i}].limits not an array`);
  });
  if (r.post_claims !== undefined && !isArr(r.post_claims)) e.push('post_claims not an array');
  if (r.checks !== undefined && !isArr(r.checks)) e.push('checks not an array');
  return e;
}

// Flags the parser derives itself. Grok's own status_flags and checks are carried as Grok's claims, never as evidence.
function deriveFlags(r, normPrimary, seenSet, dropHosts) {
  const f = [];
  const host = normPrimary ? hostOf(normPrimary) : null;
  if (r.opened_primary !== true) f.push('UNVERIFIED');
  if (r.primary_kind === 'x_only' || !normPrimary) f.push('NO_PRIMARY');
  if (host && NEVER_FETCH.includes(host)) f.push('PRIMARY_IS_X');
  if (host && dropHosts.includes(host)) f.push('HOST_DROPPED');
  if (host === 'arxiv.org') f.push('NEEDS_ARXIV_STATUS');
  if (evList(r.evidence).some((x) => x === 'numbers' || x === 'code') && isArr(r.claims) && r.claims.length === 0) f.push('NO_QUOTE');
  if (isArr(r.read_depth) && r.read_depth.length && r.read_depth.every((x) => /snippet/i.test(`${x}`))) f.push('SNIPPET_ONLY');
  if (r.fit?.level === 'adjacent') f.push('FIT_ADJACENT');
  if (r.fit?.level === 'off') f.push('FIT_OFF');
  const claimText = isArr(r.claims) ? r.claims.map((c) => `${c?.text || ''}`).join(' ') : '';
  const anyQual = isArr(r.claims) && r.claims.some((c) => isArr(c?.qualifiers) && c.qualifiers.length);
  if (QUALIFIER_RE.test(claimText) || QUALIFIER_RE.test(`${r.idea || ''} ${r.confidence_reason || ''}`) || anyQual) f.push('QUALIFIER_CHECK');
  // A file claim is owed a listing when the row's own source is a repository, or when Grok says it listed one (a paper or
  // write-up whose repository it names): either way "these files are committed" rests on Grok's word until listed.
  const grokListed = isArr(r.checks) && r.checks.some((c) => /files?_?list/i.test(`${c?.check || ''}`) && /github\.com|huggingface\.co|gitlab\.com/i.test(`${c?.result || ''}`));
  if ((['code', 'model_card', 'dataset'].includes(r.primary_kind) && FILE_CLAIM_RE.test(`${claimText} ${r.idea || ''} ${r.confidence_reason || ''}`)) || grokListed) f.push('FILE_CHECK');
  if (isArr(r.post_claims) && r.post_claims.length && normPrimary && r.primary_kind !== 'x_only') f.push('POST_VS_PRIMARY');
  if (normPrimary && seenSet.has(normPrimary)) f.push('SEEN');
  if (isArr(r.status_flags) && r.status_flags.includes('withdrawn')) f.push('GROK_SAYS_WITHDRAWN');
  return f;
}

export function parseReply(text, { seen = [], dropHosts = [] } = {}) {
  const { obj, outside, bare } = extractBlock(text);
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Refusal(3, 'REFUSED: the json block is not an object');
  if (!ACCEPTED.includes(obj.schema_version)) throw new Refusal(3, `REFUSED: schema_version is ${JSON.stringify(obj.schema_version)}, expected one of ${ACCEPTED.map((s) => `"${s}"`).join(', ')}`);
  const ver = obj.schema_version;
  if (!isArr(obj.rows)) throw new Refusal(3, 'REFUSED: no rows array');
  const seenSet = new Set(seen.map((u) => normUrl(u).url));
  const rows = obj.rows.map((r, i) => {
    const errs = r && typeof r === 'object' ? rowErrors(r, ver) : ['row is not an object'];
    const np = r && typeof r === 'object' ? normUrl(r.primary_url) : { url: null };
    const nx = r && typeof r === 'object' ? normUrl(r.x_post_url) : { url: null };
    const flags = errs.length ? ['SHAPE_ERROR'] : deriveFlags(r, np.url, seenSet, dropHosts);
    return { index: i, grok: r, primary_url_norm: np.url, primary_version_from_url: np.version, x_post_url_norm: nx.url,
      shape_errors: errs, flags, check_status: 'UNCHECKED' };
  });
  const warnings = [];
  if (bare) warnings.push('NOTE: no fence; parsed the bare object');
  if (outside) warnings.push(`text outside the json block (${outside.length} chars), first line: ${outside.split('\n')[0].slice(0, 120)}`);
  for (const k of ['searches', 'nothing_found', 'not_reached', 'rejected', 'people']) if (obj[k] !== undefined && !isArr(obj[k])) warnings.push(`${k} is not an array`);
  if (!obj.budget_used) warnings.push('budget_used missing');
  // A list field that is not a list is warned about above and carried as empty, so nothing downstream crashes on it.
  const list = (k) => (isArr(obj[k]) ? obj[k] : []);
  return { schema: ver, query_id: obj.query_id ?? null, run_date: obj.run_date ?? null, timezone: obj.timezone ?? null,
    budget_used: obj.budget_used ?? null, searches: list('searches'), nothing_found: list('nothing_found'),
    rejected: list('rejected'), not_reached: list('not_reached'), people: list('people'), warnings, rows, outside_text: outside };
}

export function summary(res) {
  const n = res.rows.length;
  const count = (fl) => res.rows.filter((r) => r.flags.includes(fl)).length;
  const kinds = {};
  for (const r of res.rows) { const k = r.grok?.primary_kind ?? '?'; kinds[k] = (kinds[k] || 0) + 1; }
  const zeroSearches = (res.searches || []).filter((s) => s && s.results_returned === 0).length;
  return [
    `rows parsed ${n} (population: the one json block in the reply; every row UNCHECKED until a checker reads its source)`,
    `shape errors ${count('SHAPE_ERROR')} · unverified by Grok's own word ${count('UNVERIFIED')} · no primary ${count('NO_PRIMARY')} · seen before ${count('SEEN')}`,
    `checks owed: arxiv status ${count('NEEDS_ARXIV_STATUS')} · qualifier ${count('QUALIFIER_CHECK')} · file listing ${count('FILE_CHECK')} · post vs primary ${count('POST_VS_PRIMARY')} · no quote ${count('NO_QUOTE')}`,
    `kinds ${JSON.stringify(kinds)}`,
    `searches reported ${(res.searches || []).length} (returned 0: ${zeroSearches}) · nothing_found ${(res.nothing_found || []).length} · rejected ${(res.rejected || []).length} · not_reached ${(res.not_reached || []).length}`,
    ...res.warnings.map((w) => `WARN ${w}`),
  ].join('\n');
}

// ---------- plan: checker lists by host ----------
export function plan(res, dropHosts = []) {
  const groups = {};
  const skipped = [];
  for (const r of res.rows) {
    const h = r.primary_url_norm ? hostOf(r.primary_url_norm) : null;
    if (!h || r.flags.includes('SHAPE_ERROR')) { skipped.push({ rank: r.grok?.rank, why: h ? 'shape error' : 'no primary url' }); continue; }
    if (r.grok.primary_kind === 'x_only') { skipped.push({ rank: r.grok.rank, why: 'x_only row: X posts are never fetched' }); continue; }
    if (NEVER_FETCH.includes(h.replace(/^www\./, '')) || dropHosts.includes(h) || dropHosts.includes(h.replace(/^www\./, ''))) { skipped.push({ rank: r.grok.rank, why: `host ${h} is never fetched` }); continue; }
    const g = h === 'arxiv.org' ? 'arxiv' : /(^|\.)huggingface\.co$/.test(h) ? 'huggingface' : /(^|\.)(github\.com|githubusercontent\.com)$/.test(h) ? 'github' : 'other';
    const item = { rank: r.grok.rank, url: r.primary_url_norm, version: r.grok.primary_version ?? r.primary_version_from_url, flags: r.flags };
    if (g === 'github') { const c = candidateFiles(r); if (c.length) item.candidate_files = c; }
    (groups[g] ||= []).push(item);
  }
  return { groups, skipped };
}

// File paths Grok names in its own `checks`, turned into raw URLs on the repository's default branch (HEAD), so a
// checker can open the named file instead of hunting. These are GROK'S CLAIMS: a path may be wrong or absent, and a 404
// is a finding, not a retry. Only for a github.com primary URL with owner/repo (added 2026-12-08).
const PATH_RE = /(?<![\w/.:-])((?:[\w.-]+\/)*[\w-][\w.-]*\.(?:md|rs|ts|tsx|js|jsx|mjs|cjs|py|go|json|jsonl|ya?ml|toml|txt|csv|ipynb|sh|sql))(?![\w/])/g;
export function candidateFiles(r) {
  const m = (r.primary_url_norm || '').match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)/);
  if (!m || !isArr(r.grok?.checks)) return [];
  const [, owner, repo] = m;
  const seen = new Set();
  const out = [];
  for (const c of r.grok.checks) {
    const s = `${c?.result || ''}`.replace(/https?:\/\/\S+/g, ' ');
    for (const mm of s.matchAll(PATH_RE)) {
      const p = mm[1].replace(/^\.?\//, '');
      if (seen.has(p)) continue;
      seen.add(p);
      out.push({ path: p, url: `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${p}`, note: 'path named by Grok; unchecked' });
    }
  }
  // A bare filename that is also the tail of a longer path named in the same row is that file, not a top-level one
  // (a reply naming "util_i18n.py" beside "pkg/core/util_i18n.py" would otherwise make a wrong raw URL).
  return out.filter((c) => c.path.includes('/') || !out.some((o) => o.path.endsWith(`/${c.path}`)));
}

// ---------- quotes: verbatim check against saved pages ----------
const norm = (s) => s.replace(/\s+/g, ' ').trim();
// Typographic quotes and non-breaking spaces are unified (a curly apostrophe on a page once missed a straight one in the
// quote). Dashes are NOT unified. `tight` drops the space that tag-stripping leaves before punctuation
// ("research ." where a sentence ends in a link), found by the 2026-12-09 dry run.
const tight = (s) => s.replace(/ ([.,;:!?)\]])/g, '$1').replace(/([(\[]) /g, '$1');
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ');
export function corpusOf(dir) {
  let out = '';
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (!/\.(pdf|png|jpe?g|gif|zip|gz|lock)$/i.test(e.name) && e.name !== 'fetch-log.txt') {
      const raw = fs.readFileSync(p, 'utf8');
      const stripped = norm(decode(raw.replace(/<[^>]+>/g, ' ')));
      out += norm(raw) + ' \n ' + stripped + ' \n ' + tight(stripped) + ' \n ';
    } } };
  walk(dir);
  return out;
}
export function checkQuotes(items, corpus) {
  const misses = [];
  let n = 0;
  for (const it of items) {
    if (!it || !isStr(it.quote) || it.quote.trim().length < 15) { misses.push({ ...it, why: 'quote missing or under 15 chars' }); continue; }
    n++;
    const a = norm(it.quote), b = norm(decode(it.quote));
    if (!corpus.includes(a) && !corpus.includes(b) && !corpus.includes(tight(b))) misses.push({ ...it, why: 'not in a saved page' });
  }
  return { checked: n, misses };
}
// The run-level quote check: each quote names the url it came from, and is matched ONLY against that url's own saved
// page, and only when the fetch log shows that page came back 2xx. A quote with no url, a url never fetched, or a failed
// fetch is a MISS, never matched against some other page (Codex review, 2026-12-09).
export function checkQuotesBound(items, runDir) {
  if (!items.length) return { checked: 0, misses: [] };
  const pages = path.join(runDir, 'pages');
  const log = readLog(fs.readFileSync(path.join(pages, 'fetch-log.txt'), 'utf8'));
  const misses = [];
  let n = 0;
  for (const it of items) {
    if (!it || !isStr(it.url) || !it.url.trim()) { misses.push({ ...it, why: 'no url: name the page the quote came from' }); continue; }
    const final = log.filter((e) => e.url === it.url && e.status !== 'START').pop();
    if (!final) { misses.push({ ...it, why: 'that url was never fetched in this run' }); continue; }
    if (!/^2\d\d$/.test(`${final.status}`)) { misses.push({ ...it, why: `that url's fetch did not succeed (${final.status})` }); continue; }
    const file = fs.readdirSync(pages, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(pages, d.name, pageName(it.url))).find((f) => fs.existsSync(f));
    if (!file) { misses.push({ ...it, why: 'the saved page for that url is missing' }); continue; }
    const raw = fs.readFileSync(file, 'utf8');
    const stripped = norm(decode(raw.replace(/<[^>]+>/g, ' ')));
    const r = checkQuotes([it], `${norm(raw)} \n ${stripped} \n ${tight(stripped)}`);
    n += r.checked;
    for (const m of r.misses) misses.push({ ...m, why: m.why === 'not in a saved page' ? 'not on that url\'s saved page' : m.why });
  }
  return { checked: n, misses };
}

// ---------- seen ledger ----------
export function readSeen(file) {
  if (!file || !fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).url);
}
export function seenEntries(res) {
  const out = [];
  for (const r of res.rows) if (r.primary_url_norm) out.push({ url: r.primary_url_norm, query_id: res.query_id, kind: 'row' });
  for (const r of res.rows) if (r.x_post_url_norm) out.push({ url: r.x_post_url_norm, query_id: res.query_id, kind: 'post' });
  for (const x of isArr(res.rejected) ? res.rejected : []) { const u = normUrl(x?.url).url; if (u) out.push({ url: u, query_id: res.query_id, kind: 'rejected' }); }
  return out;
}

// ---------- home: the state folder ----------
export function homeDir(env = process.env) { return env.GROKBOT_HOME && env.GROKBOT_HOME.trim() ? path.resolve(env.GROKBOT_HOME.trim()) : path.join(os.homedir(), 'grokbot-x-research'); }
export function ensureHome(dir) {
  const p = { home: dir, runs: path.join(dir, 'runs'), seen: path.join(dir, 'seen.jsonl'), dropped_hosts: path.join(dir, 'dropped-hosts.txt') };
  fs.mkdirSync(p.runs, { recursive: true });
  for (const f of [p.seen, p.dropped_hosts]) if (!fs.existsSync(f)) fs.writeFileSync(f, '');
  return p;
}

// ---------- fetch: one paced fetch per URL ----------
// The pacing rule is enforced here, not left to a helper's memory: at least GAP_S seconds between two fetches of the
// same host (github.com, raw.githubusercontent.com and api.github.com count as one), one fetch per URL ever, never
// x.com / twitter.com or a dropped host, and a host that refused once (403, 406, 429 or a challenge page) is never
// fetched again. The log is <run>/pages/fetch-log.txt, one line per event: "<ISO time> <host> <status> <url>".
// LIMIT: a redirect hop to another host is checked against X and the dropped list, but not paced.
// It waits out the gap itself (it sleeps), so a helper does not have to.
export const GAP_S = 60;
const REFUSED_STATUS = [403, 406, 429];
export const paceKey = (h) => (/(^|\.)(github\.com|githubusercontent\.com)$/.test(h || '') ? 'github' : h);
export function readLog(text) {
  return `${text || ''}`.split(/\r?\n/).filter(Boolean).map((l) => { const [t, host, status, url] = l.split(' '); return { t: Date.parse(t), host, status, url }; }).filter((e) => e.url);
}
export function fetchDecision(url, log, nowMs, dropHosts = [], gapS = GAP_S) {
  let u;
  try { u = new URL(url); } catch { return { refuse: 'REFUSED: not a url' }; }
  if (!/^https?:$/.test(u.protocol)) return { refuse: 'REFUSED: not an http(s) url' };
  const h = u.hostname.toLowerCase();
  if (NEVER_FETCH.includes(h.replace(/^www\./, ''))) return { refuse: `REFUSED: ${h} is never fetched (X posts are not checked by the agent)` };
  if (dropHosts.includes(h) || dropHosts.includes(h.replace(/^www\./, ''))) return { refuse: `REFUSED: ${h} is on the dropped-hosts list` };
  if (log.some((e) => e.url === url)) return { refuse: 'REFUSED: this url was fetched once already (one fetch per url; never retried)' };
  const key = paceKey(h);
  const same = log.filter((e) => paceKey(e.host) === key);
  if (same.some((e) => REFUSED_STATUS.includes(Number(e.status)) || e.status === 'CHALLENGE')) return { refuse: `REFUSED: ${h} refused an earlier fetch; never retried` };
  const times = same.map((e) => e.t).filter(Number.isFinite);
  const waitMs = times.length ? Math.max(0, gapS * 1000 - (nowMs - Math.max(...times))) : 0;
  return { host: h, waitMs };
}
// A challenge is judged by the status, the page title and known challenge-script markers, never by a word anywhere in
// the body: a normal GitHub page carries the flag name "octocaptcha_origin_optimization" (2026-12-09 dry run).
export const isChallenge = (status, body) => {
  if (REFUSED_STATUS.includes(status)) return true;
  const b = `${body || ''}`.slice(0, 200000);
  const title = (b.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1];
  return /just a moment|attention required|captcha|are you a robot|access denied|verify you are human/i.test(title) || /_cf_chl_opt|id="challenge-form"/i.test(b);
  // Not "/cdn-cgi/challenge-platform/": Cloudflare also injects that script into normal pages.
};
// Saved-page names carry a short hash of the url, so two urls never share a file.
export const pageName = (url) => url.replace(/^https?:\/\//, '').replace(/[^\w.-]+/g, '_').slice(0, 120) + '-' + createHash('sha1').update(url).digest('hex').slice(0, 8) + '.html';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// One log per RUN (<run>/pages/fetch-log.txt), shared by every checker, and a lock file around each decision, so two
// checkers cannot both pass the gap check at once, and a url fetched by one group is refused to another. A "START" line
// reserves the fetch (it counts for the gap and for one-fetch-per-url) before the request goes out.
async function withLock(lockFile, fn) {
  const t0 = Date.now();
  for (;;) {
    try { const fd = fs.openSync(lockFile, 'wx'); try { return await fn(); } finally { fs.closeSync(fd); fs.rmSync(lockFile, { force: true }); } }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      try { if (Date.now() - fs.statSync(lockFile).mtimeMs > 120000) fs.rmSync(lockFile, { force: true }); } catch { /* gone already */ }
      if (Date.now() - t0 > 180000) throw new Error('lock');
      await sleep(250);
    }
  }
}
async function fetchOne(url, runDir, group, dropFile) {
  const pages = path.join(runDir, 'pages');
  const dir = path.join(pages, group);
  fs.mkdirSync(dir, { recursive: true });
  const logFile = path.join(pages, 'fetch-log.txt');
  const readDrop = () => (dropFile ? fs.readFileSync(dropFile, 'utf8').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean) : []);
  let d;
  for (;;) {
    let wait = 0;
    try {
      d = await withLock(`${logFile}.lock`, () => {
        const dec = fetchDecision(url, readLog(fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8') : ''), Date.now(), readDrop());
        if (!dec.refuse && dec.waitMs === 0) fs.appendFileSync(logFile, `${new Date().toISOString()} ${dec.host} START ${url}\n`);
        return dec;
      });
    } catch { console.log('UNREAD: the fetch log, its lock or the drop-hosts file could not be read'); return 2; }
    if (d.refuse) { console.log(d.refuse); return 3; }
    if (d.waitMs === 0) break;
    wait = d.waitMs;
    console.log(`waiting ${Math.ceil(wait / 1000)} s for the ${GAP_S} s gap on ${paceKey(d.host)}`);
    await sleep(wait);
  }
  const line = (host, status) => fs.appendFileSync(logFile, `${new Date().toISOString()} ${host} ${status} ${url}\n`);
  // Redirects are followed by hand (at most 5), and each hop's host is checked against X and the dropped-hosts list.
  let res, body, at = url, host = d.host;
  try {
    for (let hop = 0; ; hop++) {
      res = await fetch(at, { redirect: 'manual', signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'grokbot-x-research-checker (one fetch per url, 60 s per host)' } });
      const loc = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null;
      if (!loc) break;
      if (hop >= 5) { line(host, 'ERR'); console.log(`UNREAD: more than 5 redirects from ${url}; logged, not retried`); return 2; }
      at = new URL(loc, at).href;
      host = new URL(at).hostname.toLowerCase();
      if (NEVER_FETCH.includes(host.replace(/^www\./, '')) || readDrop().includes(host)) { line(host, 'REDIRECT_REFUSED'); console.log(`REFUSED: ${url} redirects to ${host}, which is never fetched`); return 3; }
    }
    body = await res.text();
  } catch { line(host, 'ERR'); console.log(`UNREAD: the fetch of ${url} failed (network error or timeout); logged, not retried`); return 2; }
  const file = path.join(dir, pageName(url));
  fs.writeFileSync(file, body);
  if (isChallenge(res.status, body)) {
    line(host, REFUSED_STATUS.includes(res.status) ? res.status : 'CHALLENGE');
    if (dropFile) fs.appendFileSync(dropFile, `${host}\n`);
    console.log(`STOP: ${host} ${REFUSED_STATUS.includes(res.status) ? `refused the fetch (HTTP ${res.status})` : `returned a challenge page (HTTP ${res.status}); its title or a challenge-form marker says so`}. ${dropFile ? 'Added to the dropped-hosts list.' : 'Add it to dropped-hosts.txt.'} Never retry it.`);
    return 1;
  }
  line(host, res.status);
  console.log(`fetched HTTP ${res.status} ${url}${at !== url ? ` (redirected to ${at})` : ''} -> ${file}`);
  return res.ok ? 0 : 1;
}

// ---------- self-test ----------
function selfTest() {
  const results = [];
  const t = (name, fn) => { try { fn(); results.push([true, name]); } catch (e) { results.push([false, `${name}: ${e.message}`]); } };
  const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m || ''} expected ${JSON.stringify(b)} got ${JSON.stringify(a)}`); };
  const refuses = (text, code, re) => { try { parseReply(text); } catch (e) { if (!(e instanceof Refusal)) throw e; eq(e.code, code, 'code'); if (re && !re.test(e.message)) throw new Error(`message ${e.message}`); return; } throw new Error('did not refuse'); };
  const row = (o = {}) => ({ rank: 1, seen_before: false, problem_ids: [1], title: 'T', who: '@a', x_post_url: 'https://twitter.com/a/status/123?s=20',
    x_post_date: '2026-10-01', primary_url: 'https://arxiv.org/pdf/2401.00001v2.pdf', primary_kind: 'paper', primary_version: 'v2', primary_created: '2026-07-01',
    opened_primary: true, read_depth: ['abstract'], evidence: 'numbers', post_claims: [], claims: [{ text: 'recall 97.1% on 4,000 values', where: 'abstract', qualifiers: [] }],
    idea: 'i', confidence: 'medium', confidence_reason: 'r', status_flags: [], checks: [], notes: '',
    found_by: 'transformer BLEU', found_via: 'x', fit: { level: 'direct', reason: 'r' }, poster_role: 'author', ...o });
  const doc = (rows, extra = {}) => '```json\n' + JSON.stringify({ schema_version: SCHEMA, query_id: 'q', run_date: '2026-12-07', timezone: 'UTC', budget_used: { x_searches: 1 }, searches: [{ query: 'a b', results_returned: 0 }], rows, ...extra }, null, 2) + '\n```\n';

  t('refuses a reply with no json block', () => refuses('just prose', 3, /no fenced/));
  t('refuses two json blocks', () => refuses(doc([row()]) + doc([row()]), 3, /2 fenced/));
  t('refuses json that does not parse', () => refuses('```json\n{"a":\n```', 3, /does not parse/));
  t('refuses a wrong schema_version', () => refuses(doc([row()]).replace(SCHEMA, '1.0'), 3, /schema_version/));
  t('refuses a missing rows array', () => refuses('```json\n' + JSON.stringify({ schema_version: SCHEMA }) + '\n```', 3, /no rows/));
  t('refuses a json array at top level', () => refuses('```json\n[]\n```', 3, /not an object/));
  t('keeps a bad row and marks SHAPE_ERROR (never drops it)', () => { const r = parseReply(doc([row({ evidence: 'vibes' }), row({ rank: 2 })])); eq(r.rows.length, 2); eq(r.rows[0].flags, ['SHAPE_ERROR']); if (!r.rows[0].shape_errors[0].includes('evidence')) throw new Error('error text'); });
  t('empty claim text is a shape error', () => eq(parseReply(doc([row({ claims: [{ text: ' ', where: 'x' }] })])).rows[0].flags, ['SHAPE_ERROR']));
  t('non-x_only row without primary_url is a shape error', () => eq(parseReply(doc([row({ primary_url: '' })])).rows[0].flags, ['SHAPE_ERROR']));
  t('x_only row without primary_url is allowed and flagged NO_PRIMARY', () => { const f = parseReply(doc([row({ primary_kind: 'x_only', primary_url: null })])).rows[0].flags; if (!f.includes('NO_PRIMARY')) throw new Error(f); });
  t('arxiv pdf url normalises to abs without version', () => { const r = parseReply(doc([row()])).rows[0]; eq(r.primary_url_norm, 'https://arxiv.org/abs/2401.00001'); eq(r.primary_version_from_url, 'v2'); });
  t('twitter url normalises to x.com without query', () => eq(parseReply(doc([row()])).rows[0].x_post_url_norm, 'https://x.com/a/status/123'));
  t('arxiv row owes an arxiv status check even when Grok says nothing', () => { if (!parseReply(doc([row()])).rows[0].flags.includes('NEEDS_ARXIV_STATUS')) throw new Error('missing'); });
  t('opened_primary false is UNVERIFIED', () => { if (!parseReply(doc([row({ opened_primary: false })])).rows[0].flags.includes('UNVERIFIED')) throw new Error('missing'); });
  t('held-out wording in a claim owes a qualifier check', () => { if (!parseReply(doc([row({ claims: [{ text: 'held-out result 0.91 on the test split', where: 'results' }] })])).rows[0].flags.includes('QUALIFIER_CHECK')) throw new Error('missing'); });
  t('no qualifier wording, no qualifier check', () => { if (parseReply(doc([row()])).rows[0].flags.includes('QUALIFIER_CHECK')) throw new Error('spurious'); });
  t('a model card claiming an eval harness owes a file listing', () => { if (!parseReply(doc([row({ primary_kind: 'model_card', primary_url: 'https://huggingface.co/o/m', confidence_reason: 'committed eval harness' })])).rows[0].flags.includes('FILE_CHECK')) throw new Error('missing'); });
  t('a paper whose repository Grok says it listed owes a file listing (run 1 gap)', () => { if (!parseReply(doc([row({ checks: [{ check: 'files_listed', result: 'github.com/o/r (main): src/, tests/' }] })])).rows[0].flags.includes('FILE_CHECK')) throw new Error('missing'); });
  t('a files_listed check that names no repository host owes nothing extra', () => { if (parseReply(doc([row({ checks: [{ check: 'files_listed', result: 'Not done: no repository URL' }] })])).rows[0].flags.includes('FILE_CHECK')) throw new Error('spurious'); });
  t('v2: a row without found_by is a shape error', () => eq(parseReply(doc([row({ found_by: '' })])).rows[0].flags, ['SHAPE_ERROR']));
  t('v2: a row without a valid fit is a shape error', () => eq(parseReply(doc([row({ fit: { level: 'maybe', reason: 'x' } })])).rows[0].flags, ['SHAPE_ERROR']));
  t('v2: fit adjacent and off are flagged', () => { const r = parseReply(doc([row({ fit: { level: 'adjacent', reason: 'web search' } }), row({ rank: 2, fit: { level: 'off', reason: 'x' } })])); if (!r.rows[0].flags.includes('FIT_ADJACENT') || !r.rows[1].flags.includes('FIT_OFF')) throw new Error('missing'); });
  t('v2: evidence may be a list; a bad member is a shape error', () => { eq(parseReply(doc([row({ evidence: ['code', 'numbers'] })])).rows[0].shape_errors, []); eq(parseReply(doc([row({ evidence: ['code', 'vibes'] })])).rows[0].flags, ['SHAPE_ERROR']); });
  t('v2: snippet-only reading is flagged', () => { if (!parseReply(doc([row({ read_depth: ['snippet'] })])).rows[0].flags.includes('SNIPPET_ONLY')) throw new Error('missing'); });
  t('grokbot/1 replies still parse without the v2 fields', () => { const r1 = { ...row() }; delete r1.found_by; delete r1.fit; eq(parseReply(doc([r1]).replace(SCHEMA, 'grokbot/1')).rows[0].shape_errors, []); });
  t('post numbers owe a post-vs-primary check', () => { if (!parseReply(doc([row({ post_claims: [{ text: '99%' }] })])).rows[0].flags.includes('POST_VS_PRIMARY')) throw new Error('missing'); });
  t('numbers with no claims is NO_QUOTE', () => { if (!parseReply(doc([row({ claims: [] })])).rows[0].flags.includes('NO_QUOTE')) throw new Error('missing'); });
  t('seen ledger marks SEEN by normalised url, ignoring Grok\'s seen_before', () => { const r = parseReply(doc([row({ seen_before: false })]), { seen: ['https://arxiv.org/abs/2401.00001v1'] }); if (!r.rows[0].flags.includes('SEEN')) throw new Error('missing'); });
  t('every row starts UNCHECKED', () => eq(parseReply(doc([row(), row({ rank: 2 })])).rows.map((r) => r.check_status), ['UNCHECKED', 'UNCHECKED']));
  t('text outside the block is a warning, not a refusal', () => { const r = parseReply('Here you go.\n' + doc([row()]) + 'Want me to fix rows?'); if (!r.warnings.some((w) => w.startsWith('text outside'))) throw new Error('no warning'); });
  t('summary counts zero-result searches', () => { if (!/returned 0: 1/.test(summary(parseReply(doc([row()]))))) throw new Error('count'); });
  t('plan never schedules x.com or a dropped host', () => { const r = parseReply(doc([row({ primary_kind: 'write_up', primary_url: 'https://x.com/a/status/9' }), row({ rank: 2, primary_kind: 'write_up', primary_url: 'https://blog.example.org/blog/x' })]), { dropHosts: ['blog.example.org'] }); const p = plan(r, ['blog.example.org']); eq(Object.keys(p.groups).length, 0); eq(p.skipped.length, 2); });
  t('plan groups arxiv, huggingface, github and raw githubusercontent', () => { const r = parseReply(doc([row(), row({ rank: 2, primary_kind: 'model_card', primary_url: 'https://huggingface.co/o/m' }), row({ rank: 3, primary_kind: 'code', primary_url: 'https://raw.githubusercontent.com/o/r/main/README.md' })])); eq(Object.keys(plan(r).groups).sort(), ['arxiv', 'github', 'huggingface']); });
  t('quotes: a quote on the saved page holds across tags and whitespace', () => { const c = norm('<p>recall   97.1% on <b>4,000</b> values</p>') + ' \n ' + norm(decode('<p>recall   97.1% on <b>4,000</b> values</p>'.replace(/<[^>]+>/g, ' '))); eq(checkQuotes([{ rank: 1, quote: 'recall 97.1% on 4,000 values' }], c).misses.length, 0); });
  t('quotes: a curly apostrophe on the page matches a straight one in the quote', () => { const page = 'the model’s score improves on this test'; const c = norm(page) + ' \n ' + norm(decode(page)); eq(checkQuotes([{ rank: 1, quote: "the model's score improves on this test" }], c).misses.length, 0); });
  t('quotes: a reworded quote is a MISS', () => eq(checkQuotes([{ rank: 1, quote: 'recall of 97.1% on 4,000 values' }], 'recall 97.1% on 4,000 values').misses.length, 1));
  t('quotes: a short or empty quote is a MISS, never skipped silently', () => eq(checkQuotes([{ rank: 1, quote: '97%' }, { rank: 2 }], 'x').misses.length, 2));
  t('LIMIT: a paraphrase that means the same thing still MISSes (substring match only)', () => eq(checkQuotes([{ rank: 1, quote: 'ninety-seven point one percent recall' }], 'recall 97.1%').misses.length, 1));
  t('LIMIT: a SHAPE_ERROR row gets no derived check flags', () => eq(parseReply(doc([row({ confidence: 'sure' })])).rows[0].flags, ['SHAPE_ERROR']));
  t('LIMIT: Grok\'s own "withdrawn" flag is carried as its claim only, the arxiv check is still owed', () => { const f = parseReply(doc([row({ status_flags: ['withdrawn'] })])).rows[0].flags; if (!f.includes('GROK_SAYS_WITHDRAWN') || !f.includes('NEEDS_ARXIV_STATUS')) throw new Error(f); });
  // 1.2.0 (2026-12-08)
  const bareDoc = (rows) => JSON.stringify({ schema_version: SCHEMA, query_id: 'q', budget_used: { x_searches: 1 }, rows }, null, 2);
  t('accepts one bare object with schema_version when there is no fence, with a NOTE', () => { const r = parseReply(bareDoc([row()])); eq(r.rows.length, 1); if (!r.warnings.includes('NOTE: no fence; parsed the bare object')) throw new Error('no note'); });
  t('a bare object with prose around it is still refused', () => refuses('Here you go:\n' + bareDoc([row()]), 3, /no fenced/));
  t('a bare object without schema_version is refused', () => refuses(JSON.stringify({ rows: [row()] }), 3, /no fenced/));
  t('a bare object that does not parse is refused', () => refuses('{"schema_version": "grokbot/2", "rows": [', 3, /no fenced/));
  t('a fenced reply carries no bare-object note', () => { if (parseReply(doc([row()])).warnings.some((w) => w.startsWith('NOTE: no fence'))) throw new Error('spurious'); });
  t('evidence docs is accepted and the row is planned for checking', () => { const r = parseReply(doc([row({ primary_kind: 'docs', primary_url: 'https://github.com/o/r/blob/main/CHANGELOG.md', evidence: ['docs'] })])); eq(r.rows[0].shape_errors, []); eq(Object.keys(plan(r).groups), ['github']); });
  t('plan lists the files Grok names for a github row as raw HEAD urls, marked unchecked', () => {
    const r = parseReply(doc([row({ primary_kind: 'code', primary_url: 'https://github.com/o/r', checks: [{ check: 'file_read', result: 'read docs/DETAILS.md and src/builtin.rs; see https://github.com/o/r/blob/main/x.py' }, { check: 'files_listed', result: 'src/lib/config.ts, docs/DETAILS.md' }] })]));
    const c = plan(r).groups.github[0].candidate_files;
    eq(c.map((x) => x.path), ['docs/DETAILS.md', 'src/builtin.rs', 'src/lib/config.ts']);
    eq(c[0].url, 'https://raw.githubusercontent.com/o/r/HEAD/docs/DETAILS.md');
    if (!c.every((x) => /unchecked/.test(x.note))) throw new Error('not marked');
  });
  t('a bare filename that is the tail of a named path is not listed as a top-level file (1.2.1)', () => {
    const r = parseReply(doc([row({ primary_kind: 'code', primary_url: 'https://github.com/o/r', checks: [{ check: 'file_read', result: 'Read validate in pkg/core/util_i18n.py; util_i18n.py itself was fetched raw' }, { check: 'files_listed', result: 'README.md, data' }] })]));
    eq(plan(r).groups.github[0].candidate_files.map((x) => x.path), ['pkg/core/util_i18n.py', 'README.md']);
  });
  t('plan lists no candidate files for a non-github row', () => { const p = plan(parseReply(doc([row({ checks: [{ check: 'file_read', result: 'eval/run.py' }] })]))); if (p.groups.arxiv[0].candidate_files) throw new Error('spurious'); });
  t('LIMIT: a path Grok writes without an extension is not picked up', () => { const p = plan(parseReply(doc([row({ primary_kind: 'code', primary_url: 'https://github.com/o/r', checks: [{ check: 'file_read', result: 'read the Makefile and src/bin' }] })]))); if (p.groups.github[0].candidate_files) throw new Error('picked up'); });

  // 1.3.0 (2026-12-09, the shareable release): the state folder, paced fetches, and the shipped sample reply.
  // A machine where the temp folder cannot be written (a read-only sandbox) gets a FAIL line, never a crash.
  let tmp = null;
  t('the self-test can create a scratch folder in the system temp folder', () => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'grokbot-selftest-')); });
  if (tmp) try {
    t('home: GROKBOT_HOME wins over the default; otherwise the folder sits under the user\'s home', () => {
      eq(homeDir({ GROKBOT_HOME: tmp }), path.resolve(tmp));
      eq(homeDir({}), path.join(os.homedir(), 'grokbot-x-research'));
    });
    t('home: creates runs/, seen.jsonl and dropped-hosts.txt, and never overwrites one that exists', () => {
      const h = path.join(tmp, 'state');
      const p = ensureHome(h);
      if (!fs.statSync(p.runs).isDirectory()) throw new Error('no runs folder');
      fs.writeFileSync(p.dropped_hosts, 'example.org\n');
      ensureHome(h);
      eq(fs.readFileSync(p.dropped_hosts, 'utf8'), 'example.org\n');
      eq(fs.readFileSync(p.seen, 'utf8'), '');
    });
    t('seen-add round trip: a url added after one run is SEEN in the next', () => {
      const f = path.join(tmp, 'seen.jsonl');
      const res = parseReply(doc([row()]));
      fs.writeFileSync(f, seenEntries(res).map((e) => JSON.stringify(e)).join('\n') + '\n');
      if (!parseReply(doc([row()]), { seen: readSeen(f) }).rows[0].flags.includes('SEEN')) throw new Error('not seen');
    });
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  const T0 = Date.parse('2026-12-09T12:00:00Z');
  const logOf = (lines) => readLog(lines.join('\n'));
  t('fetch: never fetches x.com or twitter.com', () => { for (const u of ['https://x.com/a/status/1', 'https://twitter.com/a/status/1', 'https://www.x.com/a']) if (!/never fetched/.test(fetchDecision(u, [], T0).refuse || '')) throw new Error(u); });
  t('fetch: refuses a dropped host', () => { if (!/dropped-hosts/.test(fetchDecision('https://blog.example.org/p', [], T0, ['blog.example.org']).refuse || '')) throw new Error('fetched'); });
  t('fetch: one fetch per url, never retried', () => { if (!/once already/.test(fetchDecision('https://arxiv.org/abs/1', logOf(['2026-12-09T10:00:00.000Z arxiv.org 200 https://arxiv.org/abs/1']), T0).refuse || '')) throw new Error('refetched'); });
  t('fetch: waits out the rest of the 60 s gap on the same host', () => eq(fetchDecision('https://arxiv.org/abs/2', logOf(['2026-12-09T11:59:40.000Z arxiv.org 200 https://arxiv.org/abs/1']), T0).waitMs, 40000));
  t('fetch: github.com and raw.githubusercontent.com share one gap', () => eq(fetchDecision('https://raw.githubusercontent.com/o/r/HEAD/a.md', logOf(['2026-12-09T11:59:30.000Z github.com 200 https://github.com/o/r']), T0).waitMs, 30000));
  t('fetch: another host does not wait', () => eq(fetchDecision('https://huggingface.co/o/m', logOf(['2026-12-09T11:59:59.000Z arxiv.org 200 https://arxiv.org/abs/1']), T0).waitMs, 0));
  t('fetch: a host that refused once (429 or a challenge) is never fetched again', () => {
    for (const s of ['429', 'CHALLENGE']) if (!/refused an earlier/.test(fetchDecision('https://h.example/b', logOf([`2026-12-09T09:00:00.000Z h.example ${s} https://h.example/a`]), T0).refuse || '')) throw new Error(s);
  });
  t('fetch: a 403/406/429 or a challenge page counts as a refusal; a plain 200 page does not', () => { if (!isChallenge(429, '') || !isChallenge(200, '<title>Just a moment...</title>') || !isChallenge(200, '<form id="challenge-form">') || isChallenge(200, '<p>results</p>')) throw new Error('wrong'); });
  t('fetch: a normal page with "captcha" in its body or Cloudflare\'s page script is not a challenge (2026-12-09 dry run)', () => {
    if (isChallenge(200, '<title>GitHub - o/r</title><meta name="x" content="octocaptcha_origin_optimization">')) throw new Error('github false positive');
    if (isChallenge(200, '<title>A blog</title><script src="/cdn-cgi/challenge-platform/scripts/jsd/main.js"></script>')) throw new Error('cloudflare script false positive');
  });
  t('quotes: a sentence ending in a link matches after tag-stripping leaves "research ." (2026-12-09 dry run)', () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'grokbot-q-'));
    try { fs.writeFileSync(path.join(d, 'p.html'), '<p><a href="x">Tensor2Tensor</a>, or T2T, accelerates ML <a href="y">research</a>.</p>'); eq(checkQuotes([{ rank: 1, quote: 'Tensor2Tensor, or T2T, accelerates ML research.' }], corpusOf(d)).misses.length, 0); }
    finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  t('quotes (run level): a quote is matched only on its own url\'s saved page, only after a 2xx fetch', () => {
    const run = fs.mkdtempSync(path.join(os.tmpdir(), 'grokbot-run-'));
    try {
      const A = 'https://a.example/p', B = 'https://b.example/p', C = 'https://c.example/p';
      fs.mkdirSync(path.join(run, 'pages', 'other'), { recursive: true });
      fs.writeFileSync(path.join(run, 'pages', 'other', pageName(A)), '<p>the sentence that is only on page A</p>');
      fs.writeFileSync(path.join(run, 'pages', 'other', pageName(B)), '<p>page B says something else entirely</p>');
      fs.writeFileSync(path.join(run, 'pages', 'other', pageName(C)), '<title>Just a moment...</title> the sentence that is only on page A');
      fs.writeFileSync(path.join(run, 'pages', 'fetch-log.txt'), [`2026-12-09T10:00:00.000Z a.example START ${A}`, `2026-12-09T10:00:01.000Z a.example 200 ${A}`, `2026-12-09T10:00:00.000Z b.example 200 ${B}`, `2026-12-09T10:00:00.000Z c.example CHALLENGE ${C}`].join('\n') + '\n');
      const q = 'the sentence that is only on page A';
      const r = checkQuotesBound([{ rank: 1, url: A, quote: q }, { rank: 2, url: B, quote: q }, { rank: 3, url: C, quote: q }, { rank: 4, quote: q }, { rank: 5, url: 'https://d.example/x', quote: q }], run);
      eq(r.misses.map((m) => m.rank), [2, 3, 4, 5]);
      if (!/that url's saved page/.test(r.misses[0].why) || !/did not succeed/.test(r.misses[1].why) || !/no url/.test(r.misses[2].why) || !/never fetched/.test(r.misses[3].why)) throw new Error(JSON.stringify(r.misses.map((m) => m.why)));
    } finally { fs.rmSync(run, { recursive: true, force: true }); }
  });
  t('two urls that differ only in punctuation get different saved-page names', () => { if (pageName('https://h.example/a-b') === pageName('https://h.example/a_b')) throw new Error('collision'); });
  t('plan skips an x_only row even when Grok filled in a primary_url', () => { const p = plan(parseReply(doc([row({ primary_kind: 'x_only', primary_url: 'https://example.org/post' })]))); eq(Object.keys(p.groups).length, 0); if (!/x_only/.test(p.skipped[0].why)) throw new Error(p.skipped[0].why); });
  t('a list field that is not a list (searches: {}) is warned about and carried empty, so the summary does not crash', () => { const r = parseReply(doc([row()], { searches: {}, rejected: 'none' })); eq(r.searches, []); eq(r.rejected, []); summary(r); seenEntries(r); if (!r.warnings.some((w) => /searches is not an array/.test(w))) throw new Error('no warning'); });
  t('an X-only row with post numbers owes no post-vs-primary check (there is no primary)', () => { if (parseReply(doc([row({ primary_kind: 'x_only', primary_url: null, post_claims: [{ text: '99%' }] })])).rows[0].flags.includes('POST_VS_PRIMARY')) throw new Error('spurious'); });
  t('the shipped sample reply parses, and its X-only row is skipped by plan', () => {
    const f = fileURLToPath(new URL('../examples/sample-reply.md', import.meta.url));
    if (!fs.existsSync(f)) throw new Error(`sample missing at ${f}`); // shipped with the skill; its absence is a failure, never a skip
    const r = parseReply(fs.readFileSync(f, 'utf8'));
    eq(r.rows.filter((x) => x.flags.includes('SHAPE_ERROR')).length, 0);
    if (!plan(r).skipped.some((s) => /never fetched|no primary/.test(s.why))) throw new Error('x-only row was planned');
  });

  const fail = results.filter((r) => !r[0]);
  for (const [ok, name] of results) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
  console.log(`self-test: ${results.length - fail.length} of ${results.length} passed`);
  return fail.length ? 1 : 0;
}

// ---------- CLI ----------
function arg(name) { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; }
async function main() {
  const [cmd, a, b] = process.argv.slice(2);
  try {
    if (cmd === '--self-test') return selfTest();
    if (cmd === 'home') {
      let p; try { p = ensureHome(homeDir()); } catch { console.log(`UNREAD: cannot create or read the state folder ${homeDir()}`); return 2; }
      console.log(JSON.stringify(p, null, 2));
      return 0;
    }
    if (cmd === 'fetch') {
      const g = arg('--group');
      if (!a || !b || !g || !/^[\w-]+$/.test(g)) { console.log('usage: fetch <url> <run-folder> --group <arxiv|github|huggingface|other|...> [--drop-hosts <file>]'); return 2; }
      return await fetchOne(a, b, g, arg('--drop-hosts'));
    }
    // --drop-hosts takes a file (one host per line) or a comma-separated list. A named file that cannot be read is UNREAD.
    let dropRaw = arg('--drop-hosts') || '';
    if (dropRaw && /[\\/]|\.txt$/i.test(dropRaw)) { try { dropRaw = fs.readFileSync(dropRaw, 'utf8'); } catch { console.log('UNREAD: drop-hosts file unreadable'); return 2; } }
    const drop = dropRaw.split(/[,\r\n]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (cmd === 'parse') {
      if (!a || !arg('--out')) { console.log('usage: parse <reply.md> --out <result.json> [--seen <seen.jsonl>] [--drop-hosts h1,h2]'); return 2; }
      let text; try { text = fs.readFileSync(a, 'utf8'); } catch { console.log(`UNREAD: cannot read ${a}`); return 2; }
      let seen; try { seen = readSeen(arg('--seen')); } catch { console.log('UNREAD: seen ledger unreadable'); return 2; }
      const res = parseReply(text, { seen, dropHosts: drop });
      fs.writeFileSync(arg('--out'), JSON.stringify(res, null, 2));
      try { console.log(summary(res)); } catch { console.log('WARN the summary could not be built from these rows; read result.json'); }
      for (const r of res.rows) console.log(`row ${r.grok?.rank ?? '#' + r.index}: ${r.flags.join(' ') || '-'}${r.shape_errors.length ? ' :: ' + r.shape_errors.join('; ') : ''}`);
      return res.rows.some((r) => r.flags.includes('SHAPE_ERROR')) ? 4 : 0;
    }
    if (cmd === 'plan') {
      let res; try { res = JSON.parse(fs.readFileSync(a, 'utf8')); } catch { console.log(`UNREAD: cannot read ${a}`); return 2; }
      console.log(JSON.stringify(plan(res, drop), null, 2));
      return 0;
    }
    if (cmd === 'quotes') {
      let items, r;
      try { items = JSON.parse(fs.readFileSync(a, 'utf8')); } catch { console.log(`UNREAD: cannot read ${a}`); return 2; }
      if (!isArr(items)) { console.log('UNREAD: quotes file is not a JSON array'); return 2; }
      try { r = checkQuotesBound(items, b); } catch { console.log(`UNREAD: ${b}/pages or its fetch-log.txt unreadable`); return 2; }
      for (const m of r.misses) console.log(`MISS row ${m.rank}: ${m.why}: ${(m.quote || '').slice(0, 140)}`);
      console.log(`quotes checked ${r.checked} of ${items.length} (population: ${a}; each quote against its own url's saved page under ${b}/pages); misses ${r.misses.length}`);
      return r.misses.length ? 1 : 0;
    }
    if (cmd === 'seen-add') {
      let res; try { res = JSON.parse(fs.readFileSync(a, 'utf8')); } catch { console.log(`UNREAD: cannot read ${a}`); return 2; }
      const have = new Set(readSeen(b));
      const add = seenEntries(res).filter((e) => !have.has(e.url) && (have.add(e.url), true));
      fs.appendFileSync(b, add.map((e) => JSON.stringify({ ...e, added: new Date().toISOString() })).join('\n') + (add.length ? '\n' : ''));
      console.log(`seen ledger: ${add.length} new urls added to ${b}`);
      return 0;
    }
    console.log('usage: home | parse | plan | fetch | quotes | seen-add | --self-test (see the header)');
    return 2;
  } catch (e) {
    if (e instanceof Refusal) { console.log(e.message); return e.code; }
    console.log('ERROR: unexpected failure (no output written)');
    return 5;
  }
}
const invokedDirectly = (() => { try { return import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href; } catch { return false; } })();
if (invokedDirectly || process.argv[1]?.endsWith('grok-result.mjs')) main().then((code) => { process.exitCode = code; });
