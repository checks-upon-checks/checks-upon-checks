// node --test tools/shelf-page/build.test.mjs : reads the built pages in site/ (or the folder in SITE_DIR). Nothing is fetched.
//   1. the number of $29 skills the home page's first paragraph names equals the number it lists, in the list at the top and
//      on the shelf; the same for the free ones
//   2. every page has the same menu, and the menu's link lands on the list
//   3. the caught mistake on the home page is, word for word, the one on /consult, and is marked as made up
//   4. every page carries the same analytics script (the pages other than consult.html and index.html hold their own copy)
import { test } from "node:test"; import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const dir = process.env.SITE_DIR ?? fileURLToPath(new URL("../../site", import.meta.url));
const read = (f) => readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n");
const pages = readdirSync(dir).filter((f) => f.endsWith(".html"));
const part = (t, a, b, what) => { const i = t.indexOf(a), j = i < 0 ? -1 : t.indexOf(b, i); assert.ok(j > 0, "not found: " + what); return t.slice(i, j + b.length); };
const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const NUMBER = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const home = read("index.html");

test("the counts in the first paragraph equal the skills listed", () => {
  const lede = text(part(home, '<p class="lede">', "</p>", "the first paragraph"));
  const said = (re) => { const m = lede.match(re); assert.ok(m, `no count in: ${lede}`); return NUMBER.indexOf(m[1].toLowerCase()); };
  const list = [...part(home, '<nav class="index"', "</nav>", "the list").matchAll(/<li>.*?<span>([^<]+)<\/span>/g)].map((m) => m[1]);
  const cards = (kind) => home.split(`<li class="skill ${kind}"`).length - 1;
  const paid = said(/(\w+) are \$29 each/), free = said(/(\w+) are free/);
  assert.equal(list.filter((p) => p === "$29").length, paid, "$29 skills in the list");
  assert.equal(cards("paid"), paid, "$29 skills on the shelf");
  assert.equal(list.filter((p) => p === "Free").length, free, "free skills in the list");
  assert.equal(cards("free"), free, "free skills on the shelf");
});

test("every page has the same menu, and it lands on the list of skills", () => {
  const menu = (f) => part(read(f), '<header class="site">', "</header>", "the menu in " + f);
  for (const f of pages) assert.equal(menu(f), menu("index.html"), f);
  assert.match(menu("index.html"), /<nav aria-label="Skills"><a href="\/#skills">All skills<\/a><\/nav>/);
  assert.match(home, /<nav class="index" id="skills"/);
});

test("the caught mistake is the one on /consult, marked as made up", () => {
  const fig = text(part(home, '<figure class="caught"', "</figure>", "the caught mistake")), consult = text(read("consult.html"));
  for (const s of ["“12,400 new customers in March”", "MISS: those words are not in the file it cites.", "What 01-march-report.md says, on line 7:",
    "New customers in March: 1,310", "From the worked example that ships with /consult. The example is made up, and one quote is planted on purpose."]) {
    const same = (t) => t.replace(/\s+/g, "").includes(s.replace(/\s+/g, ""));
    assert.ok(same(fig), "home lacks: " + s); assert.ok(same(consult), "/consult lacks: " + s);
  }
  assert.ok(fig.startsWith("A made-up example"));
});

test("every page carries the same analytics script", () => {
  const script = (f) => part(read(f), "<script>\n/* PostHog", "</script>", "the analytics in " + f);
  assert.ok(pages.length >= 8);
  for (const f of pages) assert.equal(script(f), script("index.html"), f);
});
