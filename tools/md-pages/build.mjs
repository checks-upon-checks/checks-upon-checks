// node tools/md-pages/build.mjs [site folder] [--check]
// Writes a Markdown copy of each page listed in PAGES (copywriting, design-pass, usability-audit, research-check, privacy, terms) from the built HTML, so the
// copy cannot drift from the page: the same words, as Markdown, with links made absolute. index.md and consult.md are
// kept by hand and are not written here.
// --check writes nothing: it exits 1 and names each copy that differs from what this script would write.
//
// What is left out, on purpose: <head> (title, meta, scripts), the header menu (the site's navigation), anything the page
// hides from screen readers (aria-hidden: the step numbers 01-04, the copywriting page's phone-only strip that repeats
// the first struck line) or from everyone (hidden), and SVG icons. Struck-through text is kept, between ~~ marks. The
// footer follows the page's text after a --- rule.
// It knows a fixed set of HTML elements and refuses (throws) on any other, and on characters Markdown would read as
// formatting, rather than guess.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PAGES = [["copywriting.html", "copywriting.md"], ["design-pass.html", "design-pass.md"], ["usability-audit.html", "usability-audit.md"], ["research-check.html", "research-check.md"], ["privacy.html", "privacy.md"], ["terms.html", "terms.md"]];
const WIDTH = 120;

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const RAW = new Set(["script", "style", "textarea"]);
const SKIP = new Set(["script", "style", "svg", "template", "noscript", "button", "img", "picture"]);
const INLINE = new Set(["a", "abbr", "b", "br", "code", "em", "i", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "time", "u"]);
const CONTAINER = new Set(["main", "section", "div", "figure", "footer", "article", "aside"]);

const ENTITY = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === "#"
  ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
  : ENTITY[e.toLowerCase()] ?? m);
// the site's Markdown copies use straight quotes
const ascii = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');

export function parse(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const tagRe = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/gi;
  let at = 0, m;
  const text = (t) => { if (t) stack.at(-1).children.push({ tag: "#text", text: decode(t) }); };
  while ((m = tagRe.exec(html))) {
    text(html.slice(at, m.index));
    at = tagRe.lastIndex;
    if (m[1]) {
      const name = m[1].toLowerCase();
      const i = stack.findLastIndex((n) => n.tag === name);
      if (i < 1) throw new Error(`md-pages: stray </${name}>`);
      stack.length = i;
    } else if (m[2]) {
      const tag = m[2].toLowerCase(), attrs = {};
      for (const a of (m[3] ?? "").matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
        attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? "");
      const node = { tag, attrs, children: [] };
      stack.at(-1).children.push(node);
      if (RAW.has(tag)) {
        const end = html.toLowerCase().indexOf(`</${tag}`, at);
        if (end < 0) throw new Error(`md-pages: <${tag}> not closed`);
        node.children.push({ tag: "#text", text: html.slice(at, end) });
        tagRe.lastIndex = html.indexOf(">", end) + 1;
        at = tagRe.lastIndex;
      } else if (!VOID.has(tag) && !m[4]) stack.push(node);
    }
  }
  text(html.slice(at));
  return root;
}

const find = (node, tag) => {
  if (node.tag === tag) return node;
  for (const c of node.children ?? []) { const f = find(c, tag); if (f) return f; }
  return null;
};
const hidden = (n) => n.tag !== "#text" && (SKIP.has(n.tag) || n.attrs["aria-hidden"] === "true" || "hidden" in n.attrs);
const classes = (n) => (n.attrs?.class ?? "").split(/\s+/);

function inline(nodes, base) {
  let out = "", prevElement = false;
  for (const n of nodes) {
    if (n.tag === "#text") { out += ascii(n.text).replace(/\s+/g, " "); prevElement = false; continue; }
    if (hidden(n)) continue;
    if (!INLINE.has(n.tag)) throw new Error(`md-pages: <${n.tag}> inside a line of text`);
    let s;
    if (n.tag === "br") s = " ";
    else if (n.tag === "code") s = "`" + ascii(n.children.map((c) => c.text ?? "").join("")) + "`";
    else {
      const inner = inline(n.children, base);
      const wrap = (mark) => { const t = inner.trim(); return t ? inner.replace(t, mark + t + mark) : inner; };
      if (n.tag === "a") s = `[${inner.trim()}](${new URL(n.attrs.href, base).href})`;
      else if (n.tag === "b" || n.tag === "strong") s = wrap("**");
      else if (n.tag === "em" || n.tag === "i") s = wrap("*");
      else if (n.tag === "s" || classes(n).includes("struck")) s = wrap("~~");
      else s = inner;
    }
    // two elements side by side with nothing between them are two pieces of text the page lays out apart
    if (prevElement && s.trim() && /\S$/.test(out) && /^\S/.test(s)) out += " ";
    out += s;
    prevElement = !!s.trim();
  }
  return out;
}

function guard(text, where) {
  const plain = text.replace(/`[^`]*`/g, "").replace(/\[([^\]]*)\]\([^)\s]*\)/g, "$1").replace(/\*\*|~~/g, "");
  const bad = plain.match(/[*_<>\\|#[\]]/);
  if (bad) throw new Error(`md-pages: "${bad[0]}" in ${where} would need escaping: ${text.slice(0, 80)}`);
  return text;
}

function blocks(node, base) {
  const out = [];
  let run = [];
  const flush = () => {
    const t = inline(run, base).trim();
    if (t) out.push({ kind: "p", text: guard(t, `<${node.tag}>`) });
    run = [];
  };
  for (const n of node.children) {
    if (n.tag === "#text" || INLINE.has(n.tag)) { run.push(n); continue; }
    if (hidden(n)) continue;
    flush();
    const h = n.tag.match(/^h([1-6])$/);
    if (h) out.push({ kind: "h", text: "#".repeat(+h[1]) + " " + guard(inline(n.children, base).trim(), n.tag) });
    else if (n.tag === "p" || n.tag === "figcaption") {
      const t = inline(n.children, base).trim();
      if (t) out.push({ kind: "p", text: guard(t, "<p>") });
    } else if (n.tag === "ul" || n.tag === "ol") {
      const items = n.children.filter((c) => c.tag === "li");
      if (n.children.some((c) => c.tag !== "li" && !(c.tag === "#text" && !c.text.trim())))
        throw new Error(`md-pages: <${n.tag}> holds something other than <li>`);
      out.push({ kind: "list", items: items.map((li, i) => ({ marker: n.tag === "ol" ? `${i + 1}. ` : "- ", blocks: blocks(li, base) })) });
    } else if (n.tag === "details") {
      const summary = n.children.find((c) => c.tag === "summary");
      out.push({ kind: "h", text: "### " + guard(inline(summary.children, base).trim(), "<summary>") });
      out.push(...blocks({ ...n, children: n.children.filter((c) => c !== summary) }, base));
    } else if (CONTAINER.has(n.tag) || n.tag === "li") out.push(...blocks(n, base));
    else throw new Error(`md-pages: no rule for <${n.tag}>`);
  }
  flush();
  return out;
}

// Wraps at WIDTH between words, never inside a code span, a struck span or a link's address, and never so that a line
// starts with something Markdown would read as a list, a heading, a quote or a rule.
export function wrap(text, width, indent = "") {
  const words = [];
  let cur = "", code = false, strike = false, address = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "`") code = !code;
    else if (!code && text.startsWith("~~", i)) { strike = !strike; cur += "~~"; i++; continue; }
    else if (!code && text.startsWith("](", i)) address = true;
    else if (address && c === ")") address = false;
    if (c === " " && !code && !strike && !address) { if (cur) words.push(cur); cur = ""; continue; }
    cur += c;
  }
  if (cur) words.push(cur);
  const risky = (w) => /^([-+*>#=]|\d+[.)])/.test(w);
  const lines = [];
  let line = "";
  for (const w of words) {
    if (line && (line + " " + w).length > width - indent.length && !risky(w)) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
  }
  if (line) lines.push(line);
  return lines.join("\n" + indent);
}

function render(list, indent = "") {
  return list.map((b) => {
    if (b.kind === "h") return b.text;
    if (b.kind === "p") return wrap(b.text, WIDTH, indent);
    return b.items.map(({ marker, blocks: bs }) => {
      const pad = indent + " ".repeat(marker.length);
      return marker + render(bs, pad).split("\n\n").join("\n\n" + pad);
    }).join("\n");
  }).join("\n\n" + indent);
}

export function toMarkdown(html, url) {
  const doc = parse(html);
  const main = find(doc, "main"), footer = find(doc, "footer");
  if (!main || !footer) throw new Error("md-pages: the page has no <main> or no <footer>");
  // a rule (---) parts the page's own text from its footer
  return render([...blocks(main, url), { kind: "h", text: "---" }, ...blocks(footer, url)]) + "\n";
}

const args = process.argv.slice(2);
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dir = args.find((a) => !a.startsWith("--")) ?? fileURLToPath(new URL("../../site", import.meta.url));
  const check = args.includes("--check");
  let stale = 0;
  for (const [page, copy] of PAGES) {
    const html = readFileSync(join(dir, page), "utf8").replace(/\r\n/g, "\n");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
    if (!canonical) throw new Error(`md-pages: ${page} has no canonical link`);
    const md = toMarkdown(html, canonical);
    if (check) {
      let now = null;
      try { now = readFileSync(join(dir, copy), "utf8"); } catch { /* missing counts as stale */ }
      if (now !== md) { stale++; console.log(`md-pages: STALE ${copy} (${now === null ? "missing" : "differs from " + page})`); }
      else console.log(`md-pages: current ${copy}`);
    } else {
      writeFileSync(join(dir, copy), md);
      console.log(`md-pages: wrote ${copy} (${Buffer.byteLength(md)} bytes) from ${page}`);
    }
  }
  if (stale) process.exit(1);
}
