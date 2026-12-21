// node tools/desk-page/build.mjs [site folder] : writes the /consult page, site/consult.html, from page.mjs and film.mjs.
// The page's own head, analytics, structured data, menu, footer and questions stay as they are in consult.html; only the
// style and the rest of <main> are written here. In the style sheet, 12u means 12 units of a picture's own scale,
// calc(12 * var(--u)), and 12f is the same for text but never under 12 px. consult.md says the same in plain text: edit it by hand.
import { readFileSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
import { css, main as body, js } from "./page.mjs"; import { film } from "./film.mjs";
const file = join(process.argv[2] ?? fileURLToPath(new URL("../../site", import.meta.url)), "consult.html");
const src = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const cut = (a, b, from = 0) => { const i = src.indexOf(a, from), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found in consult.html: " + a); return [i, j + b.length]; };
const N = "(-?(?:\\d+\\.?\\d*|\\.\\d+))";
const units = (t) => t.replace(new RegExp(N + "f\\b(?=[;}/ ])", "g"), "max(12px,calc($1*var(--u)))").replace(new RegExp(N + "u\\b", "g"), "calc($1*var(--u))").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "\n").trim();
const [s0, s1] = cut("<style>", "</style>"), [m0] = cut("<main>", "</main>"), [f0] = cut("<footer>", "</footer>");
const fonts = src.slice(s0, s1).match(/@font-face\{[\s\S]*?\}/g).join("\n").replaceAll("url(/fonts/", "url(fonts/");
const questions = src.slice(src.indexOf("<details>"), src.lastIndexOf("</details>") + 10);
const html = src.slice(0, s0).replace('rel="preload" href="/fonts/', 'rel="preload" href="fonts/') + `<style>\n${fonts}\n${units(css)}\n</style>` + src.slice(s1, m0)
  + `<main>${body.replace("@@FAQ@@", () => questions)}</main>\n<script>\n${film}\n${js}\n</script>\n` + src.slice(f0);
writeFileSync(file, html); console.log(`wrote ${file} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
