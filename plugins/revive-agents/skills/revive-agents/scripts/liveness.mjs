#!/usr/bin/env node
// liveness.mjs: after an outage, find the background helpers (subagents) whose transcript files have not changed.
// It reads ONLY file metadata (size and modification time) and never opens a transcript, so it cannot print or be
// misled by what is in one. Anything it cannot judge from metadata is UNREAD, never fine.
// Node 18+, no dependencies. Run with --help for usage, --self-test to check itself.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SAFE_ID_RE = /^[A-Za-z0-9_-]{1,100}$/;
const SAFE_SESSION_RE = /^[A-Za-z0-9_-]{1,100}$/;
const MAX_MINUTES = 7 * 24 * 60;
const SNAPSHOT_VERSION = 1;

const USAGE = `usage:
  node liveness.mjs sessions [--cwd <project folder>] [--json]
  node liveness.mjs snapshot --dir <subagents folder> [--out <new file>] [--json]
  node liveness.mjs compare  --dir <subagents folder> (--snapshot <file> | --since <time> | --since-minutes <n>) [--id <id>] [--json]
  node liveness.mjs --example [--json]
  node liveness.mjs --self-test

sessions  lists the session folders of a project that hold helper transcripts: <config>/projects/<project>/<session>/
          subagents, where <config> is CLAUDE_CONFIG_DIR if set, else .claude in your home folder, and <project> is
          the --cwd folder (default: the current folder) with every character other than A-Z, a-z and 0-9 replaced
          by "-".
snapshot  records each agent-<id>.jsonl file's size and modification time (default file: a new one in the
          temporary folder; it never overwrites a file). UNREAD ids are saved as UNREAD; an id this check does
          not print (<unprintable-N>: anything other than 1 to 100 ASCII letters, digits, "-" or "_") is not saved.
compare   lists each helper as UNCHANGED (same size and time as the snapshot, or not modified since --since),
          CHANGED, NEW (not in the snapshot), GONE (in the snapshot, not now) or UNREAD. --id shows one helper's
          row only (UNREAD if that helper is neither in the folder nor in the snapshot); write --id=<id> for an id
          that starts with "--". Transcript names are matched in any letter case (agent-x.jsonl, agent-x.JSONL).
--since takes a date and time with a time zone, years 2000 to 9999, such as 2025-06-01T14:30:00Z or
2025-06-01T16:30:00+02:00.
Exit codes: 0 nothing UNCHANGED and nothing UNREAD; 1 at least one UNCHANGED helper; 2 usage error;
3 something could not be read (3 outranks 1); 4 no helper transcripts where it looked.`;

// A name Claude Code would give a helper transcript, in any letter case (a case-insensitive drive treats
// agent-x.JSONL and agent-x.jsonl as the same file) and with any characters in between, line breaks included.
const TRANSCRIPT_NAME_RE = /^agent-([\s\S]*)\.jsonl$/i;

class UsageError extends Error {}

// Parse YYYY-MM-DDTHH:MM[:SS[.fff]] with Z or +HH:MM / -HH:MM, years 2000 to 9999. Every part must be a real
// calendar value (2026-02-30 is refused, not rolled over). Returns epoch milliseconds, or null.
export function parseTime(v) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?(Z|([+-])(\d\d):(\d\d))$/.exec(v);
  if (!m) return null;
  const [y, mo, d, h, mi, s] = [m[1], m[2], m[3], m[4], m[5], m[6] || '0'].map(Number);
  const ms = m[7] ? Number(m[7].padEnd(3, '0')) : 0;
  if (y < 2000 || mo < 1 || mo > 12 || d < 1 || h > 23 || mi > 59 || s > 59) return null;
  const daysInMonth = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  if (d > daysInMonth) return null;
  let offsetMin = 0;
  if (m[8] !== 'Z') {
    const oh = Number(m[10]);
    const om = Number(m[11]);
    if (oh > 23 || om > 59) return null;
    offsetMin = (m[9] === '+' ? 1 : -1) * (oh * 60 + om);
  }
  return Date.UTC(y, mo - 1, d, h, mi, s, ms) - offsetMin * 60000;
}

export function parseArgs(argv) {
  const o = { cmd: null, dir: null, cwd: null, out: null, snapshot: null, since: null, sinceMinutes: null, id: null,
    json: false, selfTest: false, example: false, help: false };
  const takesValue = new Set(['--dir', '--cwd', '--out', '--snapshot', '--since', '--since-minutes', '--id']);
  const seen = new Set();
  let i = 0;
  if (argv[0] && !argv[0].startsWith('-')) {
    if (!['sessions', 'snapshot', 'compare'].includes(argv[0])) throw new UsageError('unknown command (see usage)');
    o.cmd = argv[0];
    i = 1;
  }
  for (; i < argv.length; i++) {
    let a = argv[i];
    // --id=<value> lets an id that starts with "--" be passed.
    if (a.startsWith('--id=')) {
      if (seen.has('--id')) throw new UsageError('--id given twice');
      seen.add('--id');
      const v = a.slice('--id='.length);
      if (!SAFE_ID_RE.test(v)) throw new UsageError('--id needs a helper id made of letters, digits, "-" and "_"');
      o.id = v;
      continue;
    }
    if (seen.has(a)) throw new UsageError(`${a} given twice`);
    seen.add(a);
    if (takesValue.has(a)) {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) throw new UsageError(`${a} needs a value`);
      if (v.trim() === '') throw new UsageError(`${a} needs a non-empty value`);
      i++;
      if (a === '--dir') o.dir = v;
      else if (a === '--cwd') o.cwd = v;
      else if (a === '--out') o.out = v;
      else if (a === '--snapshot') o.snapshot = v;
      else if (a === '--id') {
        if (!SAFE_ID_RE.test(v)) throw new UsageError('--id needs a helper id made of letters, digits, "-" and "_"');
        o.id = v;
      }
      else if (a === '--since') {
        const t = parseTime(v);
        if (t === null) throw new UsageError('--since needs a real date and time with a time zone, such as 2025-06-01T14:30:00Z');
        o.since = t;
      } else {
        const n = Number(v);
        if (!/^\d{1,5}(\.\d{1,3})?$/.test(v) || !Number.isFinite(n) || n <= 0 || n > MAX_MINUTES) {
          throw new UsageError(`--since-minutes needs a number of minutes above 0 and at most ${MAX_MINUTES}`);
        }
        o.sinceMinutes = n;
      }
    } else if (a === '--json') o.json = true;
    else if (a === '--self-test') o.selfTest = true;
    else if (a === '--example') o.example = true;
    else if (a === '--help' || a === '-h') o.help = true;
    else throw new UsageError('unknown argument (see usage)');
  }
  const flags = [...seen].filter((f) => f !== '--json');
  const allowed = { sessions: ['--cwd'], snapshot: ['--dir', '--out'], compare: ['--dir', '--snapshot', '--since', '--since-minutes', '--id'] };
  if (o.help) return o;
  if (o.selfTest) { if (argv.length !== 1) throw new UsageError('--self-test takes no other arguments'); return o; }
  if (o.example) { if (o.cmd || flags.length !== 1) throw new UsageError('--example takes only --json'); return o; }
  if (!o.cmd) throw new UsageError('give a command: sessions, snapshot or compare');
  for (const f of flags) if (!allowed[o.cmd].includes(f)) throw new UsageError(`${f} does not go with ${o.cmd}`);
  if (o.cmd !== 'sessions' && !o.dir) throw new UsageError(`${o.cmd} needs --dir`);
  if (o.cmd === 'compare') {
    const n = [o.snapshot, o.since, o.sinceMinutes].filter((x) => x !== null).length;
    if (n !== 1) throw new UsageError('compare needs exactly one of --snapshot, --since, --since-minutes');
  }
  return o;
}

export function configDir(env) {
  return env.CLAUDE_CONFIG_DIR ? path.resolve(env.CLAUDE_CONFIG_DIR) : path.join(os.homedir(), '.claude');
}

export function slugOf(p) {
  return path.resolve(p).replace(/[^A-Za-z0-9]/g, '-');
}

// Remove control characters from a path before printing it.
function showPath(p) { return String(p).replace(/[\u0000-\u001f\u007f-\u009f]/g, '?'); }

const isMissing = (e) => e && e.code === 'ENOENT';

// Look at every entry of a subagents folder by metadata only (lstat: links are not followed, nothing is opened).
// Returns { entries: [{ id, size, mtimeMs } | { id, unread: reason }] } or { error }.
export function readFolder(dir) {
  let st;
  try { st = fs.lstatSync(dir); } catch (e) {
    return { error: isMissing(e) ? `no such folder: ${showPath(dir)}` : `could not read the folder: ${showPath(dir)}` };
  }
  if (!st.isDirectory()) return { error: `not a folder (or a link to one): ${showPath(dir)}` };
  let names;
  try { names = fs.readdirSync(dir); } catch { return { error: `could not list the folder: ${showPath(dir)}` }; }
  const entries = [];
  let unprintable = 0;
  const count = new Map();
  for (const n of names) {
    const m = TRANSCRIPT_NAME_RE.exec(n);
    if (m && SAFE_ID_RE.test(m[1])) count.set(m[1], (count.get(m[1]) || 0) + 1);
  }
  for (const n of names) {
    const m = TRANSCRIPT_NAME_RE.exec(n);
    if (!m) continue;
    const id = m[1];
    if (!SAFE_ID_RE.test(id)) {
      unprintable++;
      entries.push({ id: `<unprintable-${unprintable}>`, unread: 'the helper id has characters this check does not print' });
      continue;
    }
    if (count.get(id) > 1) {
      // agent-x.jsonl and agent-x.JSONL side by side (possible on a case-sensitive drive): which one is the helper's
      // is unknown, so the id is UNREAD once.
      if (!entries.some((e) => e.id === id)) entries.push({ id, unread: 'two files have this id in different letter case' });
      continue;
    }
    let s;
    try { s = fs.lstatSync(path.join(dir, n)); } catch (e) {
      entries.push({ id, unread: isMissing(e) ? 'the file disappeared while the folder was read' : 'could not read the file details' });
      continue;
    }
    if (s.isSymbolicLink()) { entries.push({ id, unread: 'a link, not a file (not followed)' }); continue; }
    if (!s.isFile()) { entries.push({ id, unread: 'not a regular file (never opened)' }); continue; }
    // A file with more than one name (a hard link) could be another helper's transcript under this name.
    if (s.nlink > 1) { entries.push({ id, unread: 'the file has other names (hard links)' }); continue; }
    entries.push({ id, size: s.size, mtimeMs: s.mtimeMs });
  }
  entries.sort((a, b) => a.id.localeCompare(b.id));
  return { entries };
}

// List the session folders of a project that hold at least one helper transcript.
export function listSessions(cwd, env) {
  const projectDir = path.join(configDir(env), 'projects', slugOf(cwd));
  let ents;
  try { ents = fs.readdirSync(projectDir, { withFileTypes: true }); } catch (e) {
    if (isMissing(e)) return { error: `no Claude Code project folder at ${showPath(projectDir)} (use --cwd with the folder the session was opened in)` };
    return { error: `could not read the project folder ${showPath(projectDir)}` };
  }
  const sessions = [];
  const unreadable = [];
  for (const e of ents) {
    if (!e.isDirectory()) continue;
    const name = SAFE_SESSION_RE.test(e.name) ? e.name : '<unprintable>';
    const sub = path.join(projectDir, e.name, 'subagents');
    let st;
    try { st = fs.lstatSync(sub); } catch (err) { if (!isMissing(err)) unreadable.push(name); continue; }
    if (!st.isDirectory()) { unreadable.push(name); continue; }
    const r = readFolder(sub);
    if (r.error) { unreadable.push(name); continue; }
    if (r.entries.length === 0) continue;
    let newest = -1;
    for (const x of r.entries) if (x.mtimeMs !== undefined && x.mtimeMs > newest) newest = x.mtimeMs;
    const unread = r.entries.filter((x) => x.unread).length;
    // The JSON carries the folder's exact path; only the text display hides an unprintable session name.
    sessions.push({ session: name, dir: sub, printable: name !== '<unprintable>',
      helpers: r.entries.length, unread, newestMs: newest, ids: r.entries.map((x) => x.id) });
  }
  sessions.sort((a, b) => b.newestMs - a.newestMs);
  return { projectDir, sessions, unreadable };
}

// The folder's canonical identity: its real path as the file system spells it (so a case-only difference in how
// the user typed it on a case-insensitive drive is the same folder). Returns null if it cannot be resolved.
function canonicalDir(dir) {
  try { return fs.realpathSync.native(dir); } catch { return null; }
}

const MAX_SNAPSHOT_BYTES = 10 * 1024 * 1024;

function snapshotOf(canon, entries, nowMs) {
  const files = Object.create(null); // no prototype, so an id such as __proto__ is an ordinary key
  const unread = [];
  for (const e of entries) {
    if (e.unread) { if (SAFE_ID_RE.test(e.id)) unread.push(e.id); } else files[e.id] = { size: e.size, mtimeMs: e.mtimeMs };
  }
  return { tool: 'revive-agents', version: SNAPSHOT_VERSION, dir: canon, takenAt: new Date(nowMs).toISOString(), files, unread };
}

// Read and validate a snapshot file written by `snapshot`. Returns { snap } or { error }.
// The file must be a plain file (not a link, pipe or folder), not a helper transcript, and at most 10 MB.
export function loadSnapshot(file, canon) {
  if (TRANSCRIPT_NAME_RE.test(path.basename(file))) return { error: 'that is a helper transcript, not a snapshot' };
  let st;
  try { st = fs.lstatSync(file); } catch { return { error: `could not find the snapshot ${showPath(file)}` }; }
  if (!st.isFile()) return { error: 'the snapshot is not a plain file (not opened)' };
  // A file with more than one name (a hard link) could be a transcript under another name: refused, not opened.
  if (st.nlink > 1) return { error: 'the snapshot file has other names (hard links); not opened' };
  let real;
  try { real = fs.realpathSync.native(file); } catch { return { error: `could not resolve the snapshot ${showPath(file)}` }; }
  if (TRANSCRIPT_NAME_RE.test(path.basename(real))) return { error: 'that is a helper transcript, not a snapshot' };
  if (st.size > MAX_SNAPSHOT_BYTES) return { error: 'the snapshot is too large to be one this check wrote' };
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return { error: `could not read the snapshot ${showPath(file)}` }; }
  let s;
  try { s = JSON.parse(text); } catch { return { error: 'the snapshot is not valid JSON' }; }
  if (!s || s.tool !== 'revive-agents' || s.version !== SNAPSHOT_VERSION || typeof s.dir !== 'string' ||
      typeof s.takenAt !== 'string' || parseTime(s.takenAt) === null || !s.files || typeof s.files !== 'object' ||
      Array.isArray(s.files) || !Array.isArray(s.unread)) {
    return { error: 'the file is not a revive-agents snapshot' };
  }
  // Only the exact text `snapshot` writes is accepted. JSON.parse keeps the last of two repeated keys, so writing the
  // parsed value back out and comparing it with the file refuses a repeated key (and any other edit to the file).
  if (JSON.stringify(s, null, 2) + '\n' !== text) return { error: 'the snapshot is not exactly as the snapshot command wrote it (edited, or a key repeated)' };
  if (s.dir !== canon) return { error: 'the snapshot was taken of a different folder' };
  const files = Object.create(null);
  for (const [id, v] of Object.entries(s.files)) {
    if (!SAFE_ID_RE.test(id) || !v || typeof v !== 'object' || !Number.isSafeInteger(v.size) || v.size < 0 ||
        !Number.isFinite(v.mtimeMs)) {
      return { error: 'the snapshot has an entry this check does not accept' };
    }
    files[id] = { size: v.size, mtimeMs: v.mtimeMs };
  }
  if (!s.unread.every((id) => typeof id === 'string' && SAFE_ID_RE.test(id))) return { error: 'the snapshot has an entry this check does not accept' };
  if (new Set(s.unread).size !== s.unread.length || s.unread.some((id) => Object.prototype.hasOwnProperty.call(files, id))) {
    return { error: 'the snapshot lists a helper twice' };
  }
  return { snap: { takenAt: s.takenAt, files, unread: new Set(s.unread) } };
}

// Compare the folder now against a snapshot or a time. Returns rows [{ id, state, ageMin, reason }].
export function compareEntries(entries, { snap = null, sinceMs = null }, nowMs) {
  const rows = [];
  const seen = new Set();
  for (const e of entries) {
    seen.add(e.id);
    if (e.unread) { rows.push({ id: e.id, state: 'UNREAD', ageMin: null, reason: e.unread }); continue; }
    const ageMin = Math.max(0, (nowMs - e.mtimeMs) / 60000);
    let state;
    if (snap) {
      if (snap.unread.has(e.id)) { rows.push({ id: e.id, state: 'UNREAD', ageMin, reason: 'it could not be read when the snapshot was taken' }); continue; }
      const was = Object.prototype.hasOwnProperty.call(snap.files, e.id) ? snap.files[e.id] : null;
      if (!was) state = 'NEW';
      else state = was.size === e.size && was.mtimeMs === e.mtimeMs ? 'UNCHANGED' : 'CHANGED';
    } else {
      state = e.mtimeMs <= sinceMs ? 'UNCHANGED' : 'CHANGED';
    }
    rows.push({ id: e.id, state, ageMin, reason: null });
  }
  if (snap) {
    for (const id of Object.keys(snap.files)) if (!seen.has(id)) rows.push({ id, state: 'GONE', ageMin: null, reason: null });
    for (const id of snap.unread) if (!seen.has(id)) rows.push({ id, state: 'GONE', ageMin: null, reason: 'it could not be read when the snapshot was taken' });
  }
  const order = { UNREAD: 0, UNCHANGED: 1, GONE: 2, NEW: 3, CHANGED: 4 };
  rows.sort((a, b) => order[a.state] - order[b.state] || (b.ageMin ?? 0) - (a.ageMin ?? 0) || a.id.localeCompare(b.id));
  return rows;
}

export function exitCodeFor(rows) {
  if (rows.some((r) => r.state === 'UNREAD')) return 3;
  if (rows.some((r) => r.state === 'UNCHANGED')) return 1;
  return 0;
}

function fmtAge(a) { return a === null || a === undefined ? '-' : String(Math.floor(a)); }

function renderCompare(header, dir, rows, json) {
  const count = (s) => rows.filter((r) => r.state === s).length;
  const summary = `compare: ${rows.length} helper(s) in ${showPath(dir)}; unchanged ${count('UNCHANGED')}, changed ${count('CHANGED')}, ` +
    `new ${count('NEW')}, gone ${count('GONE')}, unread ${count('UNREAD')}`;
  if (json) {
    return [JSON.stringify({ ok: true, header, dir, helpers: rows.map((r) => ({ id: r.id, state: r.state,
      minutesSinceLastChange: r.ageMin === null ? null : Math.floor(r.ageMin), reason: r.reason })), summary }, null, 2)];
  }
  const out = [header];
  for (const r of rows) {
    const when = r.ageMin === null ? 'last change unknown' : `last changed ${fmtAge(r.ageMin)} min ago`;
    out.push(`${r.state.padEnd(10)} ${r.id}  ${when}${r.reason ? '  reason: ' + r.reason : ''}`);
  }
  out.push(summary);
  return out;
}

function failure(code, message, json) {
  return { code, lines: [json ? JSON.stringify({ ok: false, exitCode: code, message }) : message] };
}

// Run one command. Returns { code, lines }.
export function run(opts, env, nowMs = Date.now()) {
  if (opts.cmd === 'sessions') {
    const r = listSessions(opts.cwd || process.cwd(), env);
    if (r.error) return failure(3, `UNREAD: ${r.error}`, opts.json);
    // Session folders that could not be read make the listing incomplete: the readable ones are still listed,
    // with a warning, and the exit code is 3.
    const incomplete = r.unreadable.length > 0;
    const warning = incomplete ? `UNREAD: ${r.unreadable.length} session folder(s) could not be read (${r.unreadable.join(' ')}); this list is incomplete` : null;
    if (r.sessions.length === 0) {
      return failure(incomplete ? 3 : 4, incomplete ? warning : `NO-SUBAGENTS: no session under ${showPath(r.projectDir)} has a helper transcript`, opts.json);
    }
    const code = incomplete ? 3 : 0;
    if (opts.json) return { code, lines: [JSON.stringify({ ok: true, complete: !incomplete, warning, projectDir: r.projectDir, sessions: r.sessions.map((s) => ({
      session: s.session, dir: s.dir, helpers: s.helpers, unread: s.unread,
      minutesSinceNewestChange: s.newestMs < 0 ? null : Math.floor((nowMs - s.newestMs) / 60000), ids: s.ids })) }, null, 2)] };
    const lines = [`sessions with helper transcripts in ${showPath(r.projectDir)} (newest first):`];
    for (const s of r.sessions) {
      lines.push(`${s.session}  helpers ${s.helpers}  newest change ${s.newestMs < 0 ? '-' : Math.floor((nowMs - s.newestMs) / 60000)} min ago` +
        `${s.unread ? '  unread ' + s.unread : ''}  --dir ${showPath(s.dir)}${s.printable ? '' : ' (use the dir field of sessions --json)'}`);
      lines.push(`  ids: ${s.ids.join(' ')}`);
    }
    if (warning) lines.push(warning);
    return { code, lines };
  }
  // Check the reference time before touching the folder, so a bad time is a usage error whatever the folder holds.
  let sinceMs = null;
  if (opts.cmd === 'compare' && !opts.snapshot) {
    sinceMs = opts.since !== null ? opts.since : nowMs - opts.sinceMinutes * 60000;
    if (sinceMs > nowMs) return failure(2, '--since is in the future', opts.json);
  }
  const dir = path.resolve(opts.dir);
  const f = readFolder(dir);
  if (f.error) return failure(3, `UNREAD: ${f.error}`, opts.json);
  const canon = canonicalDir(dir);
  if (canon === null) return failure(3, `UNREAD: could not resolve the folder ${showPath(dir)}`, opts.json);
  // An empty folder is NO-SUBAGENTS, except when comparing with a snapshot (every saved helper is GONE; if the
  // snapshot saved none, NO-SUBAGENTS below) or asking about one helper with --id (that helper is UNREAD: not found).
  if (f.entries.length === 0 && !(opts.cmd === 'compare' && (opts.snapshot || opts.id))) {
    return failure(4, `NO-SUBAGENTS: no agent-*.jsonl helper transcript in ${showPath(dir)}`, opts.json);
  }
  if (opts.cmd === 'snapshot') {
    const snap = snapshotOf(canon, f.entries, nowMs);
    const out = opts.out ? path.resolve(opts.out)
      : path.join(os.tmpdir(), `revive-agents-snapshot-${new Date(nowMs).toISOString().replace(/[:.]/g, '-')}-${process.pid}.json`);
    if (TRANSCRIPT_NAME_RE.test(path.basename(out))) return failure(2, '--out must not be named like a helper transcript', opts.json);
    const body = JSON.stringify(snap, null, 2) + '\n';
    // Never write a snapshot that compare would refuse as too large.
    if (Buffer.byteLength(body) > MAX_SNAPSHOT_BYTES) return failure(3, 'UNREAD: too many helpers for one snapshot file; no snapshot written', opts.json);
    try { fs.writeFileSync(out, body, { flag: 'wx' }); } catch (e) {
      return failure(3, e && e.code === 'EEXIST' ? `UNREAD: ${showPath(out)} already exists; give a new --out` : `UNREAD: could not write ${showPath(out)}`, opts.json);
    }
    // Three separate counts: readable helpers saved with size and time, UNREAD ids saved as UNREAD, and
    // <unprintable-N> rows, which are not saved at all.
    const saved = Object.keys(snap.files).length;
    const unreadSaved = snap.unread.length;
    const unprintableNotSaved = f.entries.length - saved - unreadSaved;
    const anyUnread = unreadSaved + unprintableNotSaved > 0;
    const msg = `snapshot: ${saved} helper(s) saved to ${showPath(out)} at ${snap.takenAt}` +
      (unreadSaved ? `; ${unreadSaved} UNREAD id(s) saved as UNREAD` : '') +
      (unprintableNotSaved ? `; ${unprintableNotSaved} unprintable id(s) not saved` : '');
    if (opts.json) return { code: anyUnread ? 3 : 0, lines: [JSON.stringify({ ok: true, file: out, takenAt: snap.takenAt, saved, unreadSaved, unprintableNotSaved })] };
    return { code: anyUnread ? 3 : 0, lines: [msg] };
  }
  let ref;
  let header;
  if (opts.snapshot) {
    const l = loadSnapshot(path.resolve(opts.snapshot), canon);
    if (l.error) return failure(3, `UNREAD: ${l.error}`, opts.json);
    ref = { snap: l.snap };
    header = `compared with the snapshot taken at ${new Date(Date.parse(l.snap.takenAt)).toISOString()}`;
  } else {
    ref = { sinceMs };
    header = `compared with ${new Date(sinceMs).toISOString()} (UNCHANGED = not modified since then)`;
  }
  let rows = compareEntries(f.entries, ref, nowMs);
  // No transcript now and nothing saved in the snapshot (it held only unprintable rows): nothing to compare.
  if (rows.length === 0 && !opts.id) {
    return failure(4, `NO-SUBAGENTS: no agent-*.jsonl helper transcript in ${showPath(dir)}, and none saved in the snapshot`, opts.json);
  }
  if (opts.id) {
    rows = rows.filter((r) => r.id === opts.id);
    if (rows.length === 0) rows = [{ id: opts.id, state: 'UNREAD', ageMin: null, reason: 'no such helper in the folder or the snapshot' }];
  }
  return { code: exitCodeFor(rows), lines: renderCompare(header, dir, rows, opts.json) };
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(HERE, '..');
const EXAMPLE_DIR = path.join(SKILL_DIR, 'examples', 'sample-session');
const EXAMPLE_FILES = ['agent-ex01.jsonl', 'agent-ex02.jsonl', 'agent-ex03.jsonl', 'agent-ex04.jsonl', 'agent-ex06.jsonl'];
const EXAMPLE_OUTAGE_MIN = 30;

// Copy the made-up example to a scratch folder and set each file's age from ages.json.
class PackageError extends Error {}

export function stageExample(nowMs) {
  let m;
  try {
    const ages = JSON.parse(fs.readFileSync(path.join(EXAMPLE_DIR, 'ages.json'), 'utf8'));
    m = ages && ages.minutesSinceLastChange;
  } catch { throw new PackageError('could not read examples/sample-session/ages.json'); }
  if (!m || typeof m !== 'object' || Object.keys(m).sort().join() !== EXAMPLE_FILES.join()) {
    throw new PackageError(`examples/sample-session/ages.json does not list exactly ${EXAMPLE_FILES.join(', ')}`);
  }
  for (const name of EXAMPLE_FILES) {
    if (typeof m[name] !== 'number' || !Number.isFinite(m[name]) || m[name] < 0) {
      throw new PackageError(`examples/sample-session/ages.json has a bad age for ${name}`);
    }
    const rel = `examples/sample-session/subagents/${name}`;
    let st;
    try { st = fs.lstatSync(path.join(EXAMPLE_DIR, 'subagents', name)); } catch (e) {
      throw new PackageError(isMissing(e) ? `${rel} is missing` : `the details of ${rel} could not be read`);
    }
    if (!st.isFile()) throw new PackageError(`${rel} is not a regular file`);
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'revive-agents-example-'));
  try {
    const sub = path.join(tmp, 'subagents');
    fs.mkdirSync(sub);
    for (const name of EXAMPLE_FILES) {
      fs.copyFileSync(path.join(EXAMPLE_DIR, 'subagents', name), path.join(sub, name));
      const t = new Date(nowMs - m[name] * 60000);
      fs.utimesSync(path.join(sub, name), t, t);
    }
    fs.mkdirSync(path.join(sub, 'agent-ex05.jsonl')); // a folder where a transcript should be: UNREAD, never opened
    return { tmp, sub };
  } catch (e) {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* the caller reports the failure */ }
    throw e;
  }
}

function runExample(json) {
  const now = Date.now();
  let staged;
  try { staged = stageExample(now); } catch (e) {
    return failure(3, e instanceof PackageError ? `UNREAD: the example is incomplete: ${e.message}`
      : 'UNREAD: could not make a scratch copy of the example in the temporary folder', json);
  }
  let result;
  const f = readFolder(staged.sub);
  if (f.error) result = failure(3, `UNREAD: ${f.error}`, json);
  else {
    const rows = compareEntries(f.entries, { sinceMs: now - EXAMPLE_OUTAGE_MIN * 60000 }, now);
    result = { code: exitCodeFor(rows), lines: renderCompare(`example: made-up helpers; the outage began ${EXAMPLE_OUTAGE_MIN} min ago (UNCHANGED = not modified since then)`, '<example copy>', rows, json) };
  }
  let cleaned = true;
  try { fs.rmSync(staged.tmp, { recursive: true, force: true }); } catch { cleaned = false; }
  if (!cleaned) {
    if (json) { const o = JSON.parse(result.lines[0]); o.cleanupFailed = true; result.lines = [JSON.stringify(o, null, 2)]; }
    else result.lines.push('note: could not delete the scratch copy of the example');
  }
  return result;
}

// ---------------------------------------------------------------- self-test

function selfTest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  let tmp;
  try {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'revive-agents-selftest-'));
  } catch {
    console.log('FAIL could not create a scratch folder in the temporary folder; the other tests were skipped');
    console.log('self-test: 0 of 1 passed, 1 failed');
    return 1;
  }
  const now = Date.now();
  const SECRET = 'PLANTED-CONTENT-7Q';
  const mk = (dir, name, text, ageMin) => {
    fs.mkdirSync(dir, { recursive: true });
    const p = path.join(dir, name);
    fs.writeFileSync(p, text);
    const t = new Date(now - ageMin * 60000);
    fs.utimesSync(p, t, t);
    return p;
  };
  const byId = (rows) => Object.fromEntries(rows.map((r) => [r.id, r.state]));
  const skipped = [];
  try {
    // 1. package files present, regular and non-empty; the example manifest is exact
    const regular = (p) => { try { const st = fs.lstatSync(p); return st.isFile() && st.size > 0; } catch { return false; } };
    const files = [path.join(SKILL_DIR, 'SKILL.md'), path.join(SKILL_DIR, 'README.md'), path.join(EXAMPLE_DIR, 'ages.json')]
      .concat(EXAMPLE_FILES.map((f) => path.join(EXAMPLE_DIR, 'subagents', f)));
    const badFiles = files.filter((p) => !regular(p)).map((p) => path.relative(SKILL_DIR, p).split(path.sep).join('/'));
    check('package: SKILL.md, README.md, ages.json and the 5 example files are non-empty regular files' +
      (badFiles.length ? ` (missing or not plain: ${badFiles.join(', ')})` : ''), badFiles.length === 0);
    let ages = null;
    try { ages = JSON.parse(fs.readFileSync(path.join(EXAMPLE_DIR, 'ages.json'), 'utf8')); } catch { /* checked next */ }
    const documented = { 'agent-ex01.jsonl': 2, 'agent-ex02.jsonl': 42, 'agent-ex03.jsonl': 35, 'agent-ex04.jsonl': 90, 'agent-ex06.jsonl': 10 };
    check('example ages are the documented ones (2, 42, 35, 90, 10 minutes)',
      ages && JSON.stringify(ages.minutesSinceLastChange) === JSON.stringify(documented));

    // 2. the example gives the documented states
    let exRows = [];
    try {
      const staged = stageExample(now);
      const f = readFolder(staged.sub);
      exRows = compareEntries(f.entries || [], { sinceMs: now - EXAMPLE_OUTAGE_MIN * 60000 }, now);
      fs.rmSync(staged.tmp, { recursive: true, force: true });
    } catch { exRows = []; }
    const exp = { ex01: 'CHANGED', ex02: 'UNCHANGED', ex03: 'UNCHANGED', ex04: 'UNCHANGED', ex05: 'UNREAD', ex06: 'CHANGED' };
    const got = byId(exRows);
    for (const [id, st] of Object.entries(exp)) check(`example ${id} is ${st}`, got[id] === st);
    check('example has exactly 6 helpers and exits 3 (one is UNREAD on purpose)', exRows.length === 6 && exitCodeFor(exRows) === 3);

    // 3. snapshot then compare: exact size and time
    const d = path.join(tmp, 'sess', 'subagents');
    mk(d, 'agent-same.jsonl', SECRET + 'a', 20);
    mk(d, 'agent-grew.jsonl', SECRET + 'b', 20);
    mk(d, 'agent-touched.jsonl', SECRET + 'c', 20);
    mk(d, 'agent-goes.jsonl', SECRET + 'd', 20);
    const snapFile = path.join(tmp, 'snap.json');
    const s1 = run({ cmd: 'snapshot', dir: d, out: snapFile, json: false }, {}, now);
    check('snapshot saves 4 helpers and exits 0', s1.code === 0 && /^snapshot: 4 helper\(s\) saved/.test(s1.lines[0]));
    check('snapshot never overwrites a file', run({ cmd: 'snapshot', dir: d, out: snapFile, json: false }, {}, now).code === 3);
    const grew = path.join(d, 'agent-grew.jsonl');
    const gst = fs.statSync(grew);
    fs.appendFileSync(grew, 'x');
    fs.utimesSync(grew, gst.atime, gst.mtime); // same time, one byte more
    const touched = path.join(d, 'agent-touched.jsonl');
    const t2 = new Date(now - 19 * 60000);
    fs.utimesSync(touched, t2, t2); // same size, newer time
    fs.unlinkSync(path.join(d, 'agent-goes.jsonl'));
    mk(d, 'agent-born.jsonl', SECRET, 1);
    const c1 = run({ cmd: 'compare', dir: d, snapshot: snapFile, since: null, sinceMinutes: null, json: false }, {}, now);
    const s = {};
    for (const l of c1.lines) { const m = /^(\S+)\s+(\S+)\s+last change/.exec(l); if (m) s[m[2]] = m[1]; }
    check('identical size and time is UNCHANGED', s.same === 'UNCHANGED');
    check('one more byte with the same time is CHANGED', s.grew === 'CHANGED');
    check('a newer time with the same size is CHANGED', s.touched === 'CHANGED');
    check('a file not in the snapshot is NEW', s.born === 'NEW');
    check('a file gone since the snapshot is GONE', s.goes === 'GONE');
    check('an UNCHANGED helper gives exit 1', c1.code === 1);
    check('file contents never appear in the output', !c1.lines.join('\n').includes(SECRET) && !s1.lines.join('\n').includes(SECRET));

    // 4. compare since a time
    const d4 = path.join(tmp, 'd4');
    mk(d4, 'agent-old.jsonl', 'x', 40);
    mk(d4, 'agent-new.jsonl', 'x', 5);
    mk(d4, 'agent-edge.jsonl', 'x', 30);
    const c4 = compareEntries(readFolder(d4).entries, { sinceMs: now - 30 * 60000 }, now);
    const g4 = byId(c4);
    check('not modified since the time is UNCHANGED, modified after is CHANGED', g4.old === 'UNCHANGED' && g4.new === 'CHANGED');
    check('modified exactly at the time counts as UNCHANGED', g4.edge === 'UNCHANGED');
    const c4b = run({ cmd: 'compare', dir: d4, snapshot: null, since: null, sinceMinutes: 3, json: false }, {}, now);
    check('--since-minutes: all unchanged in the last 3 minutes gives exit 1', c4b.code === 1);
    check('a time in the future is refused', run({ cmd: 'compare', dir: d4, snapshot: null, since: now + 60000, sinceMinutes: null, json: false }, {}, now).code === 2);
    const fresh = path.join(tmp, 'fresh');
    mk(fresh, 'agent-a.jsonl', 'x', 1);
    check('nothing unchanged and nothing unread gives exit 0', run({ cmd: 'compare', dir: fresh, snapshot: null, since: null, sinceMinutes: 10, json: false }, {}, now).code === 0);

    // 5. what cannot be judged from metadata is UNREAD, and nothing is opened
    const d5 = path.join(tmp, 'd5');
    fs.mkdirSync(path.join(d5, 'agent-isdir.jsonl'), { recursive: true });
    mk(d5, 'agent-ok.jsonl', 'x', 40);
    mk(d5, `agent-a ^${SECRET}.jsonl`, 'x', 40);
    mk(d5, 'agent-.jsonl', 'x', 40);
    let linkMade = false;
    try { fs.symlinkSync(path.join(d5, 'agent-ok.jsonl'), path.join(d5, 'agent-link.jsonl')); linkMade = true; } catch { skipped.push('a link (this drive or account cannot make one)'); }
    const r5 = readFolder(d5).entries;
    const g5 = Object.fromEntries(r5.map((e) => [e.id, e]));
    check('a folder named like a transcript is UNREAD', g5.isdir && g5.isdir.unread);
    check('an id with other characters, or an empty id, is UNREAD and not printed', r5.filter((e) => e.id.startsWith('<unprintable-')).length === 2);
    const dU = path.join(tmp, 'dU');
    mk(dU, 'agent-upper.JSONL', 'x', 40);
    let bothCases = false;
    try { mk(dU, 'agent-twice.jsonl', 'x', 40); mk(dU, 'agent-twice.JSONL', 'y', 40); bothCases = fs.readdirSync(dU).length === 3; } catch { bothCases = false; }
    const gU = Object.fromEntries(readFolder(dU).entries.map((e) => [e.id, e]));
    check('a transcript named in upper case (.JSONL) is scanned like any other', gU.upper && !gU.upper.unread);
    if (bothCases) check('two files with the same id in different letter case are one UNREAD row', gU.twice && gU.twice.unread);
    else skipped.push('same id in two letter cases (this drive is case-insensitive)');
    check('names with line breaks are recognised as transcript names', TRANSCRIPT_NAME_RE.test('agent-a\nb.jsonl') && TRANSCRIPT_NAME_RE.test('agent-x.Jsonl'));
    if (linkMade) check('a link is UNREAD and not followed', g5.link && g5.link.unread);
    if (process.platform !== 'win32') {
      // The pipe lives in its own folder that only the time-limited child looks at, so a regression that opens it
      // fails the check instead of hanging the rest of the test.
      const dFifo = path.join(tmp, 'fifo-only');
      fs.mkdirSync(dFifo);
      const fifo = path.join(dFifo, 'agent-pipe.jsonl');
      const mkf = spawnSync('mkfifo', [fifo]);
      if (mkf.status === 0) {
        const code = `import(${JSON.stringify(pathToFileURL(fileURLToPath(import.meta.url)).href)}).then((m) => {` +
          `const e = m.readFolder(${JSON.stringify(dFifo)}).entries.find((x) => x.id === 'pipe');` +
          `process.stdout.write(e && e.unread ? 'UNREAD' : 'OTHER'); });`;
        const ch = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', timeout: 5000 });
        check('a FIFO is UNREAD and never opened (checked in a child with a 5-second limit)', !ch.error && ch.stdout === 'UNREAD');
      } else skipped.push('a FIFO (mkfifo not available)');
    } else skipped.push('a FIFO (not on Windows)');
    const c5 = run({ cmd: 'compare', dir: d5, snapshot: null, since: null, sinceMinutes: 10, json: false }, {}, now);
    check('UNREAD outranks UNCHANGED: exit 3', c5.code === 3);
    const t5 = c5.lines.join('\n') + run({ cmd: 'compare', dir: d5, snapshot: null, since: null, sinceMinutes: 10, json: true }, {}, now).lines.join('\n');
    check('a hostile file name never reaches the output (text and JSON)', !t5.includes(SECRET) && !t5.includes('^'));

    // 6. folders and snapshots that cannot be used
    check('a missing folder gives exit 3', run({ cmd: 'compare', dir: path.join(tmp, 'nope'), sinceMinutes: 5, snapshot: null, since: null, json: false }, {}, now).code === 3);
    check('a file given as the folder gives exit 3', run({ cmd: 'snapshot', dir: snapFile, out: path.join(tmp, 'x.json'), json: false }, {}, now).code === 3);
    fs.mkdirSync(path.join(tmp, 'empty'));
    const e6 = run({ cmd: 'compare', dir: path.join(tmp, 'empty'), sinceMinutes: 5, snapshot: null, since: null, json: true }, {}, now);
    check('a folder with no transcripts gives exit 4, as JSON under --json', e6.code === 4 && JSON.parse(e6.lines[0]).ok === false);
    const bad = path.join(tmp, 'bad.json');
    fs.writeFileSync(bad, '{"tool":"revive-agents","version":1}');
    check('a malformed snapshot is refused with exit 3', run({ cmd: 'compare', dir: d, snapshot: bad, since: null, sinceMinutes: null, json: false }, {}, now).code === 3);
    check('a snapshot of another folder is refused with exit 3', run({ cmd: 'compare', dir: d4, snapshot: snapFile, since: null, sinceMinutes: null, json: false }, {}, now).code === 3);
    const evil = path.join(tmp, 'evil.json');
    // Hand-made snapshots are written in the exact form `snapshot` writes, so each reaches the guard it tests.
    const writeSnap = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n');
    writeSnap(evil, { tool: 'revive-agents', version: 1, dir: canonicalDir(d), takenAt: '2030-01-01T00:00:00Z', files: { ['a\n' + SECRET]: { size: 1, mtimeMs: 1 } }, unread: [] });
    const ev = run({ cmd: 'compare', dir: d, snapshot: evil, since: null, sinceMinutes: null, json: false }, {}, now);
    check('a snapshot with a hostile id is refused and not echoed', ev.code === 3 && !ev.lines.join('\n').includes(SECRET));
    const cmpSnap = (dir, snapPath, json = false) => run({ cmd: 'compare', dir, snapshot: snapPath, since: null, sinceMinutes: null, json }, {}, now);
    check('a folder given as the snapshot is refused (not opened)', cmpSnap(d, path.join(tmp, 'empty')).code === 3);
    check('a helper transcript given as the snapshot is refused', cmpSnap(d, path.join(d, 'agent-same.jsonl')).code === 3);
    check('--out named like a helper transcript is refused', run({ cmd: 'snapshot', dir: d, out: path.join(tmp, 'agent-x.jsonl'), json: false }, {}, now).code === 2);
    check('upper-case .JSONL names are treated as transcripts too',
      cmpSnap(d, path.join(d, 'agent-same.JSONL')).code === 3 && run({ cmd: 'snapshot', dir: d, out: path.join(tmp, 'agent-y.JSONL'), json: false }, {}, now).code === 2);
    const one = run({ cmd: 'compare', dir: d, snapshot: snapFile, since: null, sinceMinutes: null, id: 'same', json: false }, {}, now);
    check('--id shows only that helper', one.code === 1 && one.lines.filter((l) => /last change/.test(l)).length === 1 && /^UNCHANGED\s+same /.test(one.lines[1]));
    const none = run({ cmd: 'compare', dir: d, snapshot: snapFile, since: null, sinceMinutes: null, id: 'nobody', json: false }, {}, now);
    check('--id of a helper that is not there is UNREAD (exit 3)', none.code === 3 && /^UNREAD\s+nobody /.test(none.lines[1]));
    const noneEmpty = run({ cmd: 'compare', dir: path.join(tmp, 'empty'), snapshot: null, since: null, sinceMinutes: 5, id: 'nobody', json: false }, {}, now);
    check('--id on an empty folder is UNREAD (exit 3), not NO-SUBAGENTS', noneEmpty.code === 3 && /^UNREAD\s+nobody /.test(noneEmpty.lines[1]));
    // Hard links, in a folder of their own so the other tests' files keep one name each.
    const dH = path.join(tmp, 'dH');
    mk(dH, 'agent-h1.jsonl', 'x', 30);
    mk(dH, 'agent-single.jsonl', 'x', 30);
    const hard = path.join(tmp, 'hard-link-alias.json');
    let linked = false;
    try {
      fs.linkSync(path.join(dH, 'agent-h1.jsonl'), hard);
      fs.linkSync(path.join(dH, 'agent-h1.jsonl'), path.join(dH, 'agent-h2.jsonl'));
      linked = true;
    } catch { skipped.push('a hard link (this drive cannot make one)'); }
    if (linked) {
      const snapH = path.join(tmp, 'snapH.json');
      run({ cmd: 'snapshot', dir: dH, out: snapH, json: false }, {}, now);
      const rH = cmpSnap(dH, hard);
      check('a snapshot path that is a hard link to another file is refused, not opened', rH.code === 3 && /hard links/.test(rH.lines[0]));
      const gH = Object.fromEntries(readFolder(dH).entries.map((e) => [e.id, e]));
      check('transcripts that share one file (hard links) are UNREAD in the scan', gH.h1 && gH.h1.unread && gH.h2 && gH.h2.unread && gH.single && !gH.single.unread);
    }
    const twice = path.join(tmp, 'twice.json');
    writeSnap(twice, { tool: 'revive-agents', version: 1, dir: canonicalDir(d), takenAt: '2030-01-01T00:00:00Z', files: { same: { size: 1, mtimeMs: 1 } }, unread: ['same'] });
    check('a snapshot that lists one helper both as saved and as UNREAD is refused', cmpSnap(d, twice).code === 3 && /twice/.test(cmpSnap(d, twice).lines[0]));
    // Snapshot values this check never writes are refused: a fractional size, an impossible date, a repeated key.
    const sameNow = JSON.parse(fs.readFileSync(snapFile, 'utf8')).files.same;
    const frac = path.join(tmp, 'frac.json');
    writeSnap(frac, { tool: 'revive-agents', version: 1, dir: canonicalDir(d), takenAt: '2030-01-01T00:00:00Z', files: { same: { size: sameNow.size + 0.5, mtimeMs: sameNow.mtimeMs } }, unread: [] });
    const rFrac = cmpSnap(d, frac);
    check('a snapshot with a fractional size is refused', rFrac.code === 3 && /does not accept/.test(rFrac.lines[0]));
    const feb30 = path.join(tmp, 'feb30.json');
    writeSnap(feb30, { tool: 'revive-agents', version: 1, dir: canonicalDir(d), takenAt: '2026-02-30T00:00:00.000Z', files: { same: sameNow }, unread: [] });
    const rFeb = cmpSnap(d, feb30);
    check('a snapshot taken on an impossible date (February 30) is refused', rFeb.code === 3 && /not a revive-agents snapshot/.test(rFeb.lines[0]));
    const dup = path.join(tmp, 'dup.json');
    fs.writeFileSync(dup, `{"tool":"revive-agents","version":1,"dir":${JSON.stringify(canonicalDir(d))},"takenAt":"2030-01-01T00:00:00.000Z",` +
      `"files":{"same":{"size":999,"mtimeMs":1},"same":${JSON.stringify(sameNow)}},"unread":[]}`);
    const rDup = run({ cmd: 'compare', dir: d, snapshot: dup, since: null, sinceMinutes: null, id: 'same', json: false }, {}, now);
    check('a snapshot with a repeated key is refused, not read as its last value', rDup.code === 3 && /repeated/.test(rDup.lines[0]));

    // 6b. snapshot edge cases
    const d6 = path.join(tmp, 'd6');
    mk(d6, 'agent-__proto__.jsonl', 'x', 20);
    mk(d6, 'agent-later.jsonl', 'x', 20);
    fs.mkdirSync(path.join(d6, 'agent-wasdir.jsonl'));
    const snap6 = path.join(tmp, 'snap6.json');
    const s6 = run({ cmd: 'snapshot', dir: d6, out: snap6, json: false }, {}, now);
    check('snapshot keeps an id named __proto__ and notes the UNREAD one', s6.code === 3 && /^snapshot: 2 helper\(s\) saved/.test(s6.lines[0]));
    fs.rmdirSync(path.join(d6, 'agent-wasdir.jsonl'));
    mk(d6, 'agent-wasdir.jsonl', 'x', 1);
    const g6 = byId(compareEntries(readFolder(d6).entries, { snap: loadSnapshot(snap6, canonicalDir(d6)).snap }, now));
    check('an id named __proto__ compares as UNCHANGED', g6.__proto__ === 'UNCHANGED');
    check('an entry UNREAD at snapshot time stays UNREAD, never NEW', g6.wasdir === 'UNREAD');
    for (const n of fs.readdirSync(d6)) fs.rmSync(path.join(d6, n), { recursive: true, force: true });
    const e6b = cmpSnap(d6, snap6);
    check('an emptied folder still lists every saved helper as GONE, including one that was UNREAD',
      e6b.code === 0 && e6b.lines.filter((l) => /^GONE /.test(l)).length === 3 && e6b.lines.some((l) => /^GONE\s+wasdir /.test(l)));
    // The snapshot reports saved helpers, UNREAD ids saved as UNREAD, and unprintable ids not saved, separately.
    const dC = path.join(tmp, 'dC');
    mk(dC, 'agent-fine.jsonl', 'x', 20);
    fs.mkdirSync(path.join(dC, 'agent-dirid.jsonl'));
    mk(dC, 'agent-odd id.jsonl', 'x', 20);
    const sC = run({ cmd: 'snapshot', dir: dC, out: path.join(tmp, 'snapC.json'), json: true }, {}, now);
    const jC = JSON.parse(sC.lines[0]);
    const tC = run({ cmd: 'snapshot', dir: dC, out: path.join(tmp, 'snapC2.json'), json: false }, {}, now).lines[0];
    check('snapshot counts saved, UNREAD-saved and unprintable-not-saved separately',
      sC.code === 3 && jC.saved === 1 && jC.unreadSaved === 1 && jC.unprintableNotSaved === 1 &&
      /; 1 UNREAD id\(s\) saved as UNREAD; 1 unprintable id\(s\) not saved$/.test(tC));
    // A snapshot that saved nothing (only unprintable ids), compared with the emptied folder: NO-SUBAGENTS, exit 4.
    const dP = path.join(tmp, 'dP');
    mk(dP, 'agent-only odd.jsonl', 'x', 20);
    const snapP = path.join(tmp, 'snapP.json');
    run({ cmd: 'snapshot', dir: dP, out: snapP, json: false }, {}, now);
    fs.unlinkSync(path.join(dP, 'agent-only odd.jsonl'));
    const rP = cmpSnap(dP, snapP, true);
    const rPid = run({ cmd: 'compare', dir: dP, snapshot: snapP, since: null, sinceMinutes: null, id: 'gone', json: false }, {}, now);
    check('an emptied folder against a snapshot that saved nothing is NO-SUBAGENTS (exit 4); --id there is UNREAD',
      rP.code === 4 && JSON.parse(rP.lines[0]).ok === false && rPid.code === 3 && /^UNREAD\s+gone /.test(rPid.lines[1]));
    const upper = d.toUpperCase();
    let sameFolder = false;
    try { sameFolder = upper !== d && fs.realpathSync.native(upper) === fs.realpathSync.native(d); } catch { sameFolder = false; }
    if (sameFolder) check('a case-only spelling of the same folder matches its snapshot', cmpSnap(upper, snapFile).code === 1);
    else skipped.push('a case-only folder spelling (this drive is case-sensitive)');

    // 6c. times
    check('an impossible date is refused, a real leap day is accepted',
      parseTime('2026-02-30T00:00:00Z') === null && parseTime('2025-13-01T00:00:00Z') === null && parseTime('2026-01-01T24:00:00Z') === null &&
      parseTime('2024-02-29T00:00:00Z') === Date.UTC(2024, 1, 29));
    check('years before 2000 are refused (no 0099 read as 1999)',
      parseTime('0099-01-01T00:00:00Z') === null && parseTime('1999-12-31T23:59:59Z') === null && parseTime('2000-01-01T00:00:00Z') === Date.UTC(2000, 0, 1));
    check('a time zone offset is applied', parseTime('2030-03-04T10:30:00+01:00') === Date.UTC(2030, 2, 4, 9, 30));
    check('a future time is refused before the folder is looked at',
      run({ cmd: 'compare', dir: path.join(tmp, 'empty'), snapshot: null, since: now + 60000, sinceMinutes: null, json: false }, {}, now).code === 2);

    // 7. sessions listing
    const cfg = path.join(tmp, 'cfg');
    const proj = path.join(tmp, 'my project');
    const pdir = path.join(cfg, 'projects', slugOf(proj));
    mk(path.join(pdir, 'sess-old', 'subagents'), 'agent-a.jsonl', 'x', 300);
    mk(path.join(pdir, 'sess-new', 'subagents'), 'agent-b.jsonl', 'x', 5);
    fs.mkdirSync(path.join(pdir, 'sess-empty', 'subagents'), { recursive: true });
    fs.mkdirSync(path.join(pdir, 'sess-none'));
    const l7 = run({ cmd: 'sessions', cwd: proj, json: false }, { CLAUDE_CONFIG_DIR: cfg }, now);
    check('sessions lists only sessions with transcripts, newest first, each with its helper ids',
      l7.code === 0 && l7.lines.length === 5 && /^sess-new /.test(l7.lines[1]) && l7.lines[2] === '  ids: b' &&
      /^sess-old /.test(l7.lines[3]) && l7.lines[4] === '  ids: a');
    mk(path.join(pdir, 'sess with space', 'subagents'), 'agent-c.jsonl', 'x', 1);
    const j7 = JSON.parse(run({ cmd: 'sessions', cwd: proj, json: true }, { CLAUDE_CONFIG_DIR: cfg }, now).lines[0]);
    const sp = j7.sessions.find((s) => s.ids.includes('c'));
    check('sessions --json gives the exact folder path even when the session name is not printable',
      sp && sp.session === '<unprintable>' && sp.dir === path.join(pdir, 'sess with space', 'subagents'));
    check('the project folder name replaces every non-alphanumeric character', /^[A-Za-z0-9-]+$/.test(slugOf(proj)) && slugOf(proj).endsWith('-my-project'));
    check('no project folder gives exit 3', run({ cmd: 'sessions', cwd: path.join(tmp, 'elsewhere'), json: false }, { CLAUDE_CONFIG_DIR: cfg }, now).code === 3);
    const lone = path.join(tmp, 'lone');
    fs.mkdirSync(path.join(cfg, 'projects', slugOf(lone), 's1', 'subagents'), { recursive: true });
    check('a project with no helper transcript gives exit 4', run({ cmd: 'sessions', cwd: lone, json: false }, { CLAUDE_CONFIG_DIR: cfg }, now).code === 4);
    const odd = path.join(tmp, 'odd');
    mk(path.join(cfg, 'projects', slugOf(odd), 's-ok', 'subagents'), 'agent-c.jsonl', 'x', 5);
    mk(path.join(cfg, 'projects', slugOf(odd), 's-bad'), 'subagents', 'not a folder', 5);
    const o7 = run({ cmd: 'sessions', cwd: odd, json: false }, { CLAUDE_CONFIG_DIR: cfg }, now);
    check('an unreadable sibling session still lists the readable ones, warns, and exits 3',
      o7.code === 3 && o7.lines.some((l) => /^s-ok /.test(l)) && /this list is incomplete$/.test(o7.lines[o7.lines.length - 1]));

    // 8. argument parsing
    const badArgs = [['--bogus'], ['frob'], ['compare'], ['compare', '--dir', 'x'], ['compare', '--dir', 'x', '--since-minutes', '5', '--snapshot', 's'],
      ['compare', '--dir', ''], ['compare', '--dir', 'x', '--since', '2030-03-04T09:30'], ['compare', '--dir', 'x', '--since-minutes', '0'],
      ['compare', '--dir', 'x', '--since-minutes', '9'.repeat(309)], ['snapshot'], ['snapshot', '--dir', 'x', '--since-minutes', '5'],
      ['sessions', '--dir', 'x'], ['--example', '--dir', 'x'], ['--self-test', '--json'], ['--json', '--json'], ['compare', '--dir', '--json'],
      ['compare', '--dir', 'x', '--since-minutes', '5', '--id', 'a b'], ['snapshot', '--dir', 'x', '--id', 'a']];
    check('bad arguments are refused', badArgs.every((a) => { try { parseArgs(a); return false; } catch (e) { return e instanceof UsageError; } }));
    const good = parseArgs(['compare', '--dir', 'x', '--since', '2030-03-04T10:30:00+01:00', '--json']);
    check('good arguments parse', good.cmd === 'compare' && good.since === Date.parse('2030-03-04T09:30:00Z') && good.json);
    const dash = parseArgs(['compare', '--dir', 'x', '--since-minutes', '5', '--id=--sample']);
    check('--id=<id> passes an id that starts with "--"', dash.id === '--sample');

    // 9. the command line itself
    const cli = (args) => spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...args], { encoding: 'utf8' });
    const k1 = cli(['compare', '--dir', d4, '--since-minutes', '3']);
    check('command line: unchanged helpers exit 1 with a summary', k1.status === 1 && /compare: 3 helper\(s\)/.test(k1.stdout));
    const k2 = cli(['--json', '--bogus']);
    let k2json = null;
    try { k2json = JSON.parse(k2.stdout); } catch { k2json = null; }
    check('command line: a usage error exits 2, as JSON under --json', k2.status === 2 && k2json && k2json.exitCode === 2);
    const k3 = cli(['--example']);
    check('command line: --example exits 3 and lists 6 helpers', k3.status === 3 && /compare: 6 helper\(s\)/.test(k3.stdout));
  } catch {
    check('self-test ran to the end without an exception', false);
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* scratch only */ }
  }
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}`);
  const passed = results.filter((r) => r.ok).length;
  const failed = results.length - passed;
  const skip = skipped.length ? `, ${skipped.length} skipped (${skipped.join('; ')})` : '';
  console.log(failed === 0 ? `self-test: ${passed} of ${results.length} passed${skip}`
    : `self-test: ${passed} of ${results.length} passed, ${failed} failed${skip}`);
  return failed === 0 ? 0 : 1;
}

// ---------------------------------------------------------------- entry

function isMain() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

function main() {
  const argv = process.argv.slice(2);
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    if (argv.includes('--json')) console.log(JSON.stringify({ ok: false, exitCode: 2, message: e.message }));
    else { console.error(e.message); console.error(USAGE); }
    return 2;
  }
  if (opts.help) { console.log(USAGE); return 0; }
  if (opts.selfTest) return selfTest();
  const r = opts.example ? runExample(opts.json) : run(opts, process.env);
  for (const l of r.lines) console.log(l);
  return r.code;
}

if (isMain()) process.exitCode = main();
