// node tools/shelf-page/build.mjs [site folder] : writes the home page, site/index.html, a caught mistake from the /consult example, then a shelf of the eight skills.
// The analytics, fonts, menu and footer are copied from consult.html, and each Buy link from the skill's own page
// (PAID below), so the pages cannot drift apart. The look is the desk page's (tools/desk-page/):
// the same desk, fonts, colours, folder and price tag. index.md says the same in plain text: edit it by hand. The
// structured data lists those eight skills in the shelf's own words. build.test.mjs checks the built pages.
import { readFileSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const dir = process.argv[2] ?? fileURLToPath(new URL("../../site", import.meta.url));
const read = (f) => readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n");
const PAID = ["consult", "copywriting", "usability-audit", "research-check", "design-pass"], FREE = ["grokbot-x-research", "revive-agents", "daybreak-review"];
const consult = read("consult.html");
const between = (t, a, b, what) => { const i = t.indexOf(a), j = i < 0 ? -1 : t.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + what); return t.slice(i, j + b.length); };
const analytics = between(consult, "<script>\n/* PostHog", "</script>", "the analytics in consult.html");
const fonts = between(consult, "<style>", "</style>", "the style in consult.html").match(/@font-face\{[\s\S]*?\}/g).join("\n");
const header = between(consult, '<header class="site">', "</header>", "the menu in consult.html");
const footer = between(consult, "<footer>", "</footer>", "the footer in consult.html");
// each skill's Buy link, read from its own page; every Buy button on that page must agree
const LIVE = /^https:\/\/buy\.stripe\.com\/(?!test_)[A-Za-z0-9]+$/;
const link = (t, page) => { const all = [...new Set([...t.matchAll(/data-cta="[^"]+" href="([^"]+)"/g)].map((m) => m[1]))]; if (all.length !== 1 || !LIVE.test(all[0])) throw new Error(page + ": not one live Buy link: " + all); return all[0]; };
const BUY = Object.fromEntries(PAID.map((id) => [id, link(read(`${id}.html`), `${id}.html`)]));
const REPO = "https://github.com/checks-upon-checks/checks-upon-checks";
const GH = `${REPO}/tree/main/plugins/`;

const SITE = "https://checksuponchecks.com/";
const TITLE = "A second opinion, and copy with its claims checked | Checks Upon Checks";
const H1 = ["Get a second opinion.", "Get copy with its claims checked."];
const DESCRIPTION = "Skills for Claude Code: /consult, copywriting, design-pass, usability-audit and research-check, $29 each, one-time, plus sales tax where it applies, and three free skills.";
// The words on site/og-home.png, drawn by tools/share-image/og-home.html: change them together.
const IMAGE_ALT = "Checks Upon Checks. Get a second opinion. Get copy with its claims checked. Skills for Claude Code. /consult, $29: Stuck on a big decision in Claude Code? Claude writes one prompt. You paste it into another AI and bring the answers back. copywriting, $29: Claude drafts your product copy. A fresh Claude session or an outside AI chat checks its claims against your evidence. grokbot-x-research, free. revive-agents, free. Paid skills: $29 each, one-time, plus sales tax where it applies.";

// The words of the eight skills on the shelf, written once: the shelf below and the structured data both read them.
const SKILL = {
  consult: { name: "/consult", get: "Stuck on a big decision in Claude Code? Get a second opinion from another AI.", text: [
    "Claude puts one to six files in a folder and writes one prompt. You paste the prompt and attach the files in any AI chat app that can read your files and lets you copy its reply, then bring the answers back, and Claude compares them with your files.",
    "The other models can be wrong too, so Claude also checks the quotes they cite."] },
  copywriting: { name: "copywriting", get: "Write the words customers read. Then have a reviewer check the claims.", text: [
    "Claude drafts your product copy, and a fresh Claude session or an outside AI chat you use checks its claims against your evidence."] },
  "usability-audit": { name: "usability-audit", get: "Get a report on your web page: what to fix, and what to fix first.", text: [
    "Claude looks at one page, or a short flow, as a first-time visitor would, and writes a report with up to three things to fix first. Each finding comes with a picture, a measurement or the exact words from your page, and a one-line fix.",
    "It opens and scrolls up to five pages that each have their own address. It does not press buttons or fill in forms. It is an inspection by an AI: no person tries your site."] },
  "research-check": { name: "research-check", get: "Stuck on a decision? Get a research prompt, then a check of what comes back.", text: [
    "Claude writes one prompt, and you paste it into one or two research tools you use, such as ChatGPT or Claude’s Research. Bring their reports back. Claude checks the claims against the pages they cite, where it can save those pages, and tells you what to do.",
    "It checks what a source says, not whether the source is right."] },
  "design-pass": { name: "design-pass", get: "Claude draws a new first screen for your site. You pick it, or you don’t.", text: [
    "You pick between the new screen and the current one from shuffled, unlabelled pictures. After the pick, Claude tells you which sentences on your page it found your own code contradicts.",
    "It is for a website that runs on your computer, not for phone apps or for screens behind a sign-in."] },
  "grokbot-x-research": { name: "grokbot-x-research", get: "Ask a question, and Claude writes a prompt asking Grok to search X for what people have built or measured about it.", text: [
    "Claude then checks Grok’s finds against the source pages it can open (the paper, the code, the write-up) and tells you which finds those pages support and which stay unchecked."],
    needs: "You need Node.js 18 or newer and internet access for the source checks. For a real run you also need Grok, where you paste the prompt yourself." },
  "revive-agents": { name: "revive-agents", get: "Did Claude Code’s background helper agents stay silent after an outage? Ask Claude to try restarting them.", text: [
    "An outage here means your plan’s usage limit ran out, tokens were exhausted, or the connection dropped.",
    "Try it first on six made-up helpers: its README shows how."],
    needs: "You need Node.js 18 or newer." },
  "daybreak-review": { name: "daybreak-review", get: "Want a security review of your code? Claude writes the prompt for it, then checks the report you bring back.", text: [
    "You run the prompt in OpenAI’s Codex with Daybreak on. Claude then tries to trace each finding through your code, marks what it could not settle, and says what to fix first.",
    "Try it first on a made-up app and report: that needs neither Codex nor Daybreak access."],
    needs: "To run the review with Daybreak you need access that only OpenAI can give, and OpenAI does not guarantee approval. Two services receive code from your project: the one your Claude Code uses and, through Codex, OpenAI’s. Be sure you may share it with both before you open the project in Claude Code. This is an independent skill, not made or endorsed by OpenAI." },
};
const words = (id) => [SKILL[id].get, ...SKILL[id].text].join(" ");
// A paid skill is a Product with an Offer, in the same shape as on its own page (consult.html, copywriting.html), and the
// same @id, so the two descriptions are of one product. A free skill is SoftwareSourceCode: what you get is its source
// in a public repository under the MIT License, with nothing to buy, so it carries no Offer.
const product = (id) => { const url = `${SITE}${id}`; return { "@type": "Product", "@id": `${url}#${id}`, name: SKILL[id].name,
  category: "Claude Code skill", description: words(id), url, brand: { "@type": "Brand", name: "Checks Upon Checks" },
  manufacturer: { "@id": `${SITE}#maker` },
  offers: { "@type": "Offer", url, price: "29.00", priceCurrency: "USD", availability: "https://schema.org/InStock",
    priceSpecification: { "@type": "UnitPriceSpecification", price: "29.00", priceCurrency: "USD", valueAddedTaxIncluded: false } } }; };
const source = (id) => ({ "@type": "SoftwareSourceCode", "@id": `${GH}${id}`, name: SKILL[id].name, description: words(id),
  url: `${GH}${id}`, codeRepository: REPO, license: `${REPO}/blob/main/LICENSE`, isAccessibleForFree: true,
  publisher: { "@id": `${SITE}#maker` } });
const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": [
  { "@type": "Organization", "@id": `${SITE}#maker`, name: "Skylark Creations LLC", url: "https://skylarkcreations.com/", email: "hello@skylarkcreations.com" },
  { "@type": "WebSite", "@id": `${SITE}#website`, name: "Checks Upon Checks", url: SITE, publisher: { "@id": `${SITE}#maker` } },
  { "@type": "ItemList", "@id": `${SITE}#skills`, name: "Skills for Claude Code", numberOfItems: PAID.length + FREE.length, itemListElement:
    [...PAID.map(product), ...FREE.map(source)]
      .map((item, i) => ({ "@type": "ListItem", position: i + 1, item })) },
] });

const tab = `<svg class="tab" viewBox="0 0 1000 60" aria-hidden="true" preserveAspectRatio="none"><path d="M0 60V26Q0 4 24 4H300q16 0 26 14l12 18q8 12 24 12H976q24 0 24 24" fill="url(#fB)"/></svg>`;
const paid = (id, name, get, text, buy, page) => `<li class="skill paid" aria-labelledby="${id}">${tab}<div class="inside">
    <div class="what"><h3 id="${id}">${name}</h3>
      <p class="get">${get}</p>
      ${text.map((t) => `<p>${t}</p>`).join("\n      ")}
      <p class="more"><a href="${page}">See how ${name} works</a></p></div>
    <div class="tag"><i class="hole" aria-hidden="true"></i><p class="big">$29</p><p>one-time, plus sales tax where it applies.</p>
      <a class="btn" data-cta="shelf_${id}" href="${buy}">Buy ${name} for $29</a>
      <p class="after">Refund within 14 days, no questions. Stripe’s payment page will show our company name, Skylark Creations LLC.</p></div></div></li>`;
const free = (id, get, text, needs) => `<li class="skill free" aria-labelledby="${id}"><div class="inside">
    <div class="what"><h3 id="${id}">${id}</h3>
      <p class="get">${get}</p>
      ${text.map((t) => `<p>${t}</p>`).join("\n      ")}
      <p class="needs">${needs}</p></div>
    <div class="tag"><i class="hole" aria-hidden="true"></i><p class="big">Free</p><p>MIT License</p>
      <a class="btn" href="${GH}${id}">Get it on GitHub</a></div></div></li>`;

// The caught mistake, in the words of consult.html's worked example (its #check section): change them together.
const caught = `<figure class="caught" aria-labelledby="caught-cap">
    <p class="made">A made-up example</p>
    <p class="who">Another AI cites</p>
    <p class="strip"><span class="struck">“12,400 new customers in March”</span></p>
    <p class="verdict"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M6 6 30 30M30 6 6 30" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg><span><b>MISS:</b> those words are not in the file it cites.</span></p>
    <p class="who">What 01-march-report.md says, on line 7:</p>
    <p class="real"><span>New customers in March: 1,310</span></p>
    <figcaption id="caught-cap">From the worked example that ships with /consult. The example is made up, and one quote is planted on purpose. <a href="/consult">See how /consult works</a></figcaption>
  </figure>`;

const main = `<main><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="fB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3A033"/><stop offset="1" stop-color="#B97818"/></linearGradient></defs></svg>
<div class="first"><div class="wrap">
  <div class="words"><h1>${H1.map((s) => `<span>${s}</span>`).join(" ")}</h1>
  <p class="lede">Add-ons (“skills”) for Claude Code, Anthropic’s coding tool. Five are $29 each. Three are free.</p></div>
  ${caught}
  <p class="fine">The paid skills need Claude Code on your own computer, not a phone, and Node.js 18 or newer.</p>
  <nav class="index" id="skills" aria-label="The skills on this page"><ul>
    ${[...PAID.map((id) => [id, SKILL[id].name, "$29"]), ...FREE.map((id) => [id, id, "Free"])].map(([id, name, price]) => `<li><a href="#${id}"><b>${name}</b><span>${price}</span></a></li>`).join("\n    ")}
  </ul></nav>
</div></div>
<section id="paid" aria-labelledby="paid-h"><div class="wrap">
  <h2 class="group" id="paid-h">Paid skills</h2>
  <ul class="shelf">
  ${PAID.map((id) => paid(id, SKILL[id].name, SKILL[id].get, SKILL[id].text, BUY[id], `/${id}`)).join("\n  ")}
  </ul>
</div></section>
<section id="free" aria-labelledby="free-h"><div class="wrap">
  <h2 class="group" id="free-h">Free skills</h2>
  <p class="note">Each one’s README on GitHub has its install commands for Claude Code.</p>
  <ul class="shelf">
  ${FREE.map((id) => free(id, SKILL[id].get, SKILL[id].text, SKILL[id].needs)).join("\n  ")}
  </ul>
</div></section>
<section id="details"><div class="wrap"><div class="papers">
  <div class="need"><h2>What you need</h2>
  <p>For the paid skills:</p>
  <ul><li>Claude Code on your own computer: the Claude desktop app’s Code tab in a Local session, or Claude Code in a terminal.</li>
  <li>Node.js 18 or newer.</li>
  <li>For /consult: one or more other AI chat apps you already use that accept file attachments.</li>
  <li>For /consult: a home folder whose path has no apostrophe.</li>
  <li>For copywriting: ideally, a chat app from another AI company to act as the reviewer. With only Claude, use a fresh Claude context; the review is labelled same-family if Claude wrote any of the wording under review.</li>
  <li>For copywriting: real customer words for the brief: support emails, interview notes, reviews. With fewer than 10 excerpts or fewer than 5 different people, it writes plain descriptions of what the product visibly does.</li>
  <li>For design-pass: Chrome, Edge or Chromium, and a website that runs on your computer.</li>
  <li>For usability-audit: Chrome, Edge or Chromium, and a page that opens without signing in.</li>
  <li>For research-check: your own account with at least one AI tool that writes research reports from the web, unless you only bring reports you already have.</li></ul>
  <p>Each skill’s own page has its full list.</p></div>
  <div class="after-pay"><h2>After you pay</h2>
  <ol><li>Stripe sends you to a download page. Its button works for 15 minutes; bookmark the page, and while your order shows as paid, opening it again gives you a fresh button.</li>
  <li>The download is a zip. Install it once, as its README shows.</li>
  <li>Then start a new Claude Code session and type <code>/consult dry run</code>, <code>/copywriting dry run</code>, <code>/design-pass dry run</code>, <code>/usability-audit dry run</code> or <code>/research-check dry run</code>, whichever you bought, to try the made-up example that ships with it.</li></ol>
  <p>Refund within 14 days, no questions. To ask for one, email <a href="mailto:hello@skylarkcreations.com">hello@skylarkcreations.com</a> with your receipt.</p></div>
  <div id="faq"><h2>Questions</h2>
  <h3>What gets sent, and where?</h3>
    <p>With /consult, Claude reads the files and prompt in your Claude Code session before you send them, and the files you attach and the prompt you paste into another company’s chat app go to that company.</p>
    <p>With copywriting, Claude reads your brief and copy in your Claude Code session. A prompt you paste into another company’s chat app carries the brief and the copy; the prompt and anything you attach go to that company.</p>
    <p>With design-pass, Claude reads your code and the pictures of your screens in your Claude Code session, so they go to the AI service that session uses.</p>
    <p>With usability-audit, a script tries each web page you name twice, in a browser on your computer, and Claude may try again if that fails, so those sites can get the visits. Claude reads the pictures and the words of those pages in your Claude Code session, so they go to the AI service that session uses.</p>
    <p>With research-check, the prompt you paste into another company’s tool can hold facts about you, and it goes to that company. A script on your computer then tries web addresses taken from the reports you bring back, so those sites can get a visit. The AI service your Claude Code session uses receives the files, reports and source pages Claude reads, including any page text you provide.</p>
    <p>What each free skill runs, sends and fetches is in its README.</p>
  <h3>Who makes them?</h3>
    <p>Checks Upon Checks is made by Skylark Creations LLC. Claude and Claude Code are products of Anthropic; this site and its skills are independent of Anthropic.</p></div>
</div></div></section>
</main>`;

const css = String.raw`
:root{--cream:#FFF4DC;--ink:#2A1B14;--soft:#5F4A3B;--yellow:#FFD257;--teal:#1F7674;
--sans:"Atkinson Hyperlegible Next","Segoe UI",system-ui,sans-serif;--mono:"Atkinson Hyperlegible Mono",ui-monospace,"Cascadia Mono",Menlo,Consolas,monospace;
--paper:linear-gradient(#FFFBEF,#F7EBD2);--drop:0 2px 3px rgba(18,6,2,.45),0 14px 26px -4px rgba(18,6,2,.6)}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;background:#1C0D07}
body{margin:0;color:var(--cream);font:400 1.0625rem/1.55 var(--sans);background:#2B150B url(desk.webp) 50% 0/1200px 800px}
p{margin:0 0 1rem}a{color:var(--yellow);text-underline-offset:.18em}b,strong{font-weight:700}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--yellow);outline-offset:3px;border-radius:4px}
code{font-family:var(--mono);font-size:.96em;background:#FFFDF6;border:1px solid #DCCBA6;color:var(--ink);padding:0 .3em;border-radius:4px;white-space:nowrap}
:root{--pad:clamp(12px,4vw,40px)}.wrap{max-width:76rem;margin:0 auto;padding:0 var(--pad)}
h1,h2{font-weight:800;letter-spacing:-.018em;text-wrap:balance;margin:0}
h2{font-size:clamp(1.7rem,1.2rem + 2vw,2.6rem);line-height:1.08;margin:0 0 .6em}
header.site{position:relative;z-index:3;background:rgba(21,8,4,.55)}header.site .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;height:48px;font-size:min(1.0625rem,4.35vw)}
header.site nav{display:flex;gap:16px}header.site a{color:var(--cream)}.brand{font-weight:800;text-decoration:none;white-space:nowrap}.brand span{color:var(--yellow)}
.btn{display:block;text-align:center;font-weight:800;font-size:1.125rem;line-height:1.2;background:linear-gradient(#FFDD7A,#FFC83A);color:var(--ink);text-decoration:none;padding:15px 24px;border-radius:8px;box-shadow:inset 0 1px 0 #FFF0BF,0 3px 0 #A86C10,0 10px 18px rgba(18,6,2,.5)}
.btn:hover{background:linear-gradient(#FFE79B,#FFD257)}.btn:active{transform:translateY(2px);box-shadow:inset 0 1px 0 #FFF0BF,0 1px 0 #A86C10}

/* the first screen: what this is, in two lines */
.first{position:relative;background:radial-gradient(90% 70% at 62% 40%,rgba(255,190,110,.22),transparent 70%),linear-gradient(rgba(21,8,4,.72),rgba(21,8,4,.3) 60%,rgba(21,8,4,.45));padding:clamp(18px,3.5vw,52px) 0 clamp(18px,2.6vw,36px)}
h1{color:var(--cream);font-size:clamp(2rem,1.25rem + 3.3vw,3.6rem);line-height:1.06;text-shadow:0 2px 8px rgba(20,7,3,.8);margin:0 0 12px}h1 span{display:block}
.lede{font-size:clamp(1.08rem,1rem + .45vw,1.3rem);line-height:1.45;max-width:36em;margin:0 0 8px;text-shadow:0 1px 4px rgba(20,7,3,.9)}
.first .fine{font-size:.97rem;line-height:1.4;color:#EBD9BC;margin:0;text-shadow:0 1px 4px rgba(20,7,3,.9)}
/* the caught mistake, a sheet of paper on the desk */
.caught{margin:14px 0 14px;background:var(--paper);color:var(--ink);border-radius:5px;box-shadow:var(--drop);padding:14px 16px 13px;max-width:34rem;line-height:1.35}.caught p{margin:0}
.caught .made{display:inline-block;background:var(--ink);color:var(--cream);font-size:.95rem;font-weight:700;border-radius:4px;padding:3px 9px;margin:0 0 9px}
.caught .who{font-size:1rem;color:var(--soft);font-weight:700;margin:0 0 4px}
.caught .strip{font-size:clamp(1.12rem,1rem + .5vw,1.35rem);font-weight:700}.struck{background:linear-gradient(#B42318,#B42318) 0 56%/100% .14em no-repeat,#FFE08A;padding:.12em .35em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.caught .verdict{display:flex;gap:9px;align-items:center;margin:9px 0 11px;color:#B42318;font-weight:600}.caught .verdict svg{width:20px;height:20px;flex:none}.caught .verdict b{font-weight:800}
.caught .real{font-family:var(--mono);font-size:clamp(1rem,.95rem + .3vw,1.15rem)}.caught .real span{text-decoration:underline 3px var(--teal);text-underline-offset:5px}
.caught figcaption{margin:13px 0 0;padding:9px 0 0;border-top:1px solid #DCCBA6;font-size:.95rem;line-height:1.4;color:var(--soft)}.caught a{color:#1B5F5D;font-weight:700}.caught a:focus-visible{outline-color:var(--teal)}
/* the eight skills at a glance, a note on the desk */
.index{margin:16px 0 0;background:var(--paper);color:var(--ink);border-radius:5px;box-shadow:var(--drop);padding:4px 16px;max-width:30rem}
.index ul{list-style:none;margin:0;padding:0}.index li+li{border-top:2px solid #E6D6B4}
.index a{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 0;color:var(--ink);text-decoration:none;font-size:1.06rem;line-height:1.25}
.index a b{font-weight:800;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em;overflow-wrap:anywhere}.index a span{font-weight:700;color:var(--soft);white-space:nowrap}
.index a:hover b{text-decoration-thickness:2px}.index a:focus-visible{outline-color:var(--teal)}
@media (min-width:60rem){.first .wrap{display:grid;grid-template-columns:minmax(0,1fr) 27rem;grid-template-rows:1fr auto 1fr auto;column-gap:56px}.words{grid-area:2/1}.first .fine{grid-area:3/1}.caught{grid-area:1/2/4/3;align-self:center;margin:0;padding:20px 24px 18px;transform:rotate(1.2deg)}.index{grid-area:4/1/5/3;max-width:none;margin:34px 0 0;padding:6px 22px}.index ul{display:grid;grid-template-columns:repeat(4,1fr);column-gap:40px}.index li:nth-child(-n+4){border-top:0}.index a{padding:11px 0}}
.what h3,.index{scroll-margin-top:24px}

/* the shelf: each skill is a folder with a price tag on it */
section{padding:clamp(26px,4vw,52px) 0 0}
h2.group{font-size:1rem;line-height:1.2;text-transform:uppercase;letter-spacing:.09em;color:var(--yellow);text-shadow:0 1px 4px rgba(20,7,3,.9);margin:0 0 12px}
.shelf{list-style:none;margin:0;padding:0;display:grid;gap:clamp(30px,4vw,44px)}
.skill{display:flex;flex-direction:column;color:var(--ink);container-type:inline-size}
.tab{display:block;width:100%;height:36px;margin-bottom:-12px}
.inside{flex:1;display:flex;flex-direction:column;gap:22px;border-radius:10px;padding:clamp(20px,3vw,32px);box-shadow:0 3px 5px rgba(18,6,2,.5),0 20px 34px -2px rgba(18,6,2,.65)}
.paid .inside{background:linear-gradient(#FFD064,#F0A834)}
.free .inside{background:var(--paper)}
.note{margin:-4px 0 14px;font-size:1rem;line-height:1.4;text-shadow:0 1px 4px rgba(20,7,3,.9)}
.what h3{font-size:clamp(1.75rem,1.3rem + 1.5vw,2.4rem);font-weight:800;letter-spacing:-.02em;line-height:1.05;margin:0 0 .45em;overflow-wrap:anywhere}
.what p{max-width:36em;margin:0 0 .8rem}.what p:last-child{margin:0}
.get{font-size:clamp(1.12rem,1.04rem + .4vw,1.3rem);font-weight:800;line-height:1.3;letter-spacing:-.005em}
.free .get{font-size:clamp(1.06rem,1rem + .3vw,1.18rem);font-weight:700}
.inside a:not(.btn){color:var(--ink);font-weight:700}.inside a:focus-visible{outline-color:var(--ink)}
.more{font-size:1.06rem}.needs{font-size:.97rem;color:var(--soft)}
.tag{position:relative;margin-top:auto;border-radius:14px;padding:28px 22px 20px;text-align:center;box-shadow:0 8px 18px rgba(90,48,4,.45)}
.paid .tag{background:var(--paper)}.free .tag{background:#FFE89C}
.tag p{margin:0 0 12px;line-height:1.35}.tag .big{font-size:3.4rem;font-weight:800;line-height:.95;letter-spacing:-.04em;margin:0 0 6px}.tag .after{margin:12px 0 0;font-weight:700}
.hole{position:absolute;left:50%;top:10px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#C78420;box-shadow:0 0 0 4px #E7D6B4}
.tag .btn:focus-visible{outline-color:var(--teal)}
@container (min-width:28rem) and (max-width:35.99rem){.tag{display:grid;grid-template-columns:auto 1fr;column-gap:20px;align-items:center;text-align:left;padding:26px 24px 18px}.tag p{margin:0}.tag .btn{grid-column:1/-1;margin-top:14px}.tag .after{grid-column:1/-1;text-align:center}}
@container (min-width:36rem){.inside{display:grid;grid-template-columns:1.2fr 1fr;align-items:center;gap:32px}.tag{margin:0;transform:rotate(1.2deg)}}
@media (min-width:60rem){.shelf{grid-template-columns:1fr 1fr}.skill:last-child:nth-child(odd){grid-column:1/-1}}

/* the details: what you need, after you pay, questions */
#details{padding-bottom:56px}
.papers{background:var(--paper);color:var(--ink);box-shadow:var(--drop);border-radius:5px;padding:clamp(24px,4vw,44px);display:grid;gap:36px;font-size:1rem;line-height:1.5}
.papers h2{font-size:1.35rem;margin:0 0 .6em}.papers p,.papers li{margin:0 0 .65rem}.papers ul,.papers ol{margin:0 0 .65rem;padding-left:1.2rem}.papers a{color:#1B5F5D}.papers code{white-space:normal}
.papers h3{font-size:1.06rem;line-height:1.3;margin:0 0 .4rem;padding-top:.7rem;border-top:1px solid #DCCBA6}.papers a:focus-visible{outline-color:var(--teal)}
@media (min-width:60rem){.papers{grid-template-columns:1.1fr 1.1fr 1fr;gap:48px}}
footer{background:rgba(21,8,4,.8);padding:36px 0;font-size:1rem}footer p{margin:0 0 .4rem}
`;
const tidy = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "\n").trim();

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITLE}</title>
<meta name="description" content="${DESCRIPTION}">
<link rel="canonical" href="${SITE}">
<link rel="alternate" type="text/markdown" href="${SITE}index.md" title="This page as Markdown">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Checks Upon Checks">
<meta property="og:url" content="${SITE}">
<meta property="og:title" content="${H1.join(" ")}">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:image" content="${SITE}og-home.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${IMAGE_ALT}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="fonts/atkinson-hyperlegible-next-latin.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">
${ld}
</script>
${analytics}
<style>
${fonts}
${tidy(css)}
</style></head><body>${header}
${main}
${footer}
</body></html>
`;
const out = join(dir, "index.html"); writeFileSync(out, html); console.log(`wrote ${out} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
