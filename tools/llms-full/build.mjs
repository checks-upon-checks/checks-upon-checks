// node tools/llms-full/build.mjs [site folder] [--check]
// Writes site/llms-full.txt, the site's text for an agent in one file: llms.txt's summary (everything above its first
// "## " section), then the Markdown copy of each page in PAGES, in that order. Each page goes under a heading made of the
// page's own <title> and its canonical address, read from the HTML; the copy's own headings move one level down so they
// sit under it. No words are written here: edit the pages and their Markdown copies, then run this.
// --check writes nothing: it exits 1 when llms-full.txt is missing or differs from what this script would write.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PAGES = [["index.html", "index.md"], ["consult.html", "consult.md"], ["copywriting.html", "copywriting.md"], ["design-pass.html", "design-pass.md"],
  ["usability-audit.html", "usability-audit.md"], ["research-check.html", "research-check.md"],
  ["privacy.html", "privacy.md"], ["terms.html", "terms.md"]];

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function buildFull(read) {
  const llms = read("llms.txt");
  const cut = llms.search(/^## /m);
  if (cut < 0) throw new Error("llms-full: llms.txt has no ## section to end its summary");
  const parts = [llms.slice(0, cut).trimEnd()];
  for (const [page, copy] of PAGES) {
    const html = read(page);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const url = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
    if (!title || !url) throw new Error(`llms-full: ${page} has no <title> or no canonical link`);
    const md = read(copy).trim().replace(/^(#{1,5}) /gm, "#$1 ");
    parts.push(`# ${decode(title)} (${url})\n\n${md}`);
  }
  return parts.join("\n\n") + "\n";
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith("--")) ?? fileURLToPath(new URL("../../site", import.meta.url));
  const read = (f) => readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n");
  const full = buildFull(read);
  if (args.includes("--check")) {
    let now = null;
    try { now = read("llms-full.txt"); } catch { /* missing counts as stale */ }
    if (now !== full) {
      console.log(`llms-full: STALE llms-full.txt (${now === null ? "missing" : "differs from llms.txt and the Markdown copies"})`);
      process.exit(1);
    }
    console.log("llms-full: current llms-full.txt");
  } else {
    writeFileSync(join(dir, "llms-full.txt"), full);
    console.log(`llms-full: wrote llms-full.txt (${Buffer.byteLength(full)} bytes)`);
  }
}
