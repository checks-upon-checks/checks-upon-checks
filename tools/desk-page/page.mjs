// The desk: the folder, the prompt, the two chats and the hands that carry them, on one wooden desk.
const BUY = "https://buy.stripe.com/9B67sE1rVam75vK50QdnW01";
const svg = (vb, inner, cls = "", extra = "") => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" ${extra}>${inner}</svg>`;

const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="fF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD064"/><stop offset="1" stop-color="#EFA42C"/></linearGradient>
<linearGradient id="fB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3A033"/><stop offset="1" stop-color="#B97818"/></linearGradient>
<linearGradient id="sk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E3A27A"/><stop offset="1" stop-color="#A9623F"/></linearGradient>
<linearGradient id="sl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#EDB23A"/><stop offset="1" stop-color="#C98A1E"/></linearGradient>
<path id="arm" d="M-6 -84C40 -92 74 -62 92 -18C124 62 190 150 268 246C352 348 402 470 440 780L130 840C134 630 96 500 40 396C-14 296 -58 150 -82 40C-98 -34 -62 -74 -6 -84Z"/>
<symbol id="thumb" viewBox="-110 -100 900 1980" overflow="visible">
<g fill="#120602" stroke="#120602" stroke-linejoin="round"><use href="#arm" opacity=".055" stroke-width="6" transform="translate(0 5)"/><use href="#arm" opacity=".055" stroke-width="16" transform="translate(0 6)"/><use href="#arm" opacity=".055" stroke-width="26" transform="translate(0 8)"/><use href="#arm" opacity=".055" stroke-width="36" transform="translate(0 10)"/><use href="#arm" opacity=".055" stroke-width="46" transform="translate(0 12)"/><use href="#arm" opacity=".055" stroke-width="56" transform="translate(0 14)"/></g><use href="#arm" fill="url(#sk)"/>
<path d="M96 -8C128 70 192 154 268 246C352 348 402 470 440 780L372 790C350 510 300 400 226 296C160 204 112 110 96 -8Z" fill="#8E4E30" opacity=".35"/>
<path d="M-48 -36C-40 -66 0 -78 30 -62C56 -48 62 -14 70 14C50 34 -8 50 -34 38C-46 14 -54 -12 -48 -36Z" fill="#F7CDB4"/>
<path d="M-40 -34C-34 -56 0 -66 22 -54" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>
<path d="M22 168C50 152 88 136 116 130M44 196C70 182 104 168 130 164" fill="none" stroke="#9C5736" stroke-width="5" stroke-linecap="round" opacity=".55"/>
<path d="M92 690C200 628 330 612 452 640L760 1860L250 1880C236 1400 190 1000 92 690Z" fill="url(#sl)"/>
<path d="M108 742C214 682 340 664 464 690M122 796C226 738 350 720 476 742" fill="none" stroke="#A36C10" stroke-width="10" stroke-linecap="round"/></symbol>
<symbol id="pair" viewBox="0 0 64 40"><path d="M2 12q0-3 3-3h11l4 4h16v22H2Z" fill="#C78420"/><path d="M6 5h26v22H6Z" fill="#FFF8E6"/><path d="M9 9h16M9 13h19" stroke="#A98B5B" stroke-width="1.6"/><path d="M0 18q0-2 2-2h34q2 0 2 2l-1 18q0 3-3 3H4q-3 0-3-3Z" fill="#F6B63E"/><g transform="rotate(7 50 20)"><rect x="40" y="6" width="22" height="29" rx="2" fill="#fff"/><path d="M40 8q0-2 2-2h18q2 0 2 2v5H40Z" fill="#1F7674"/><path d="M43 18h15M43 22.5h13M43 27h15" stroke="#BDB5A6" stroke-width="1.8"/></g></symbol>
</defs></svg>`;

const folderBack = svg("0 0 180 104", `<path d="M2 24q0-8 8-8h40l11 10h107q8 0 8 8v62H4Z" fill="url(#fB)"/>`, "fb", 'preserveAspectRatio="none"');
const folderFront = svg("0 0 180 64", `<path d="M0 8q0-7 7-7h166q7 0 7 7l-4 49q-1 7-8 7H12q-7 0-8-7Z" fill="url(#fF)"/><path d="M5 9q0-4 4-4h160" fill="none" stroke="#FFE9AE" stroke-width="2" stroke-linecap="round"/>`, "ff", 'preserveAspectRatio="none"');
const down = svg("0 0 18 26", `<path d="M9 3.6v19M2.5 16.1 9 23.6l6.5-7.5" fill="none" stroke="#140703" stroke-opacity=".55" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 2v19M2.5 14.5 9 22l6.5-7.5" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`, "down");
const dots = `<i class="dots" aria-hidden="true"></i>`;
const hand = (c) => `<div class="hand ${c}" aria-hidden="true"><svg><use href="#thumb"/></svg></div>`;
const tick = svg("0 0 40 36", `<path d="M4 20L15 31L36 5" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, "tick");
const cross = svg("0 0 36 36", `<path d="M6 6 30 30M30 6 6 30" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>`, "cross");
const up = svg("0 0 20 20", `<path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
const FILES = ["01-monthly-costs.md", "02-who-upgraded.md", "03-free-plan-use.md", "04-two-options.md"];
const folder = `<div class="folder">${folderBack}${FILES.map((f, i) => `<span class="slip s${i}">${f}</span>`).join("")}${folderFront}</div>`;
const person = (x, c) => `<g fill="${c}"><circle cx="${x}" cy="9" r="5.500"/><path d="M${x - 8} 32v-6q0-9 8-9t8 9v6Z"/></g>`.replace(/(\.\d)00/g, "$1");
const crowd = svg("0 0 64 34", person(12, "#8FB9B7") + person(28, "#5FA09E") + person(52, "#E8633A"), "mugs");
const clip = `<svg class="clip" aria-hidden="true"><use href="#pair"/></svg>`;

const hero = `
<figure class="stage" id="picture" aria-labelledby="pic-cap">
  <figcaption id="pic-cap"><span>A made-up example.</span> <button type="button" class="play" hidden>Play again</button></figcaption>
  <div class="scene">
    <div class="win w1">${dots}<b>In Claude Code</b>
      <div class="cart">${crowd}<span>840 free, 22&nbsp;pay</span><strong>Loses <em>$112</em></strong></div>
      <div class="ask1"><p class="tries"><span>Keep it.</span> <span>Drop it.</span> <span>Keep it.</span></p><p class="q">Drop the free plan?</p><span class="cmd"><i>&gt;</i> /consult</span></div></div>
    <div class="set">${folder}
    <div class="prompt"><b>PROMPT.txt</b><span class="ask">Drop the free plan, or keep it?</span></div></div>
    <p class="say one">${down}<span>You paste the prompt and attach the files <em>in any AI chat app that can read your files<br> and lets you copy its reply</em></span>${down}</p>
    <div class="chat a"><b>Another AI</b><p><strong>“Keep it.</strong> 17 of your 22 paying customers started free.”</p>${clip}</div>
    <div class="chat b"><b>A third AI</b><p><strong>“Drop it.</strong> It costs more than your customers pay you.”</p>${clip}</div>
    <div class="ans a" aria-hidden="true"><s></s><s></s><s></s></div><div class="ans b" aria-hidden="true"><s></s><s></s><s></s></div>
    <p class="say two">${down}<span>You bring the answers back</span>${down}</p>
    <div class="laptop"><div class="win w2">${dots}<b>Claude Code<span class="fix"> checks both answers</span></b><div class="code" aria-hidden="true"><i></i><i class="mid"></i><i></i><u class="scan"></u></div><div class="done"><span>They differ. In your file 02, line 4:</span><strong><em>17 of 22<br>started free</em></strong>${tick}</div></div><div class="deck" aria-hidden="true"></div></div>
    <div class="carry" aria-hidden="true"></div>
    ${hand("l")}${hand("r")}
  </div>
</figure>`;

const pencil = svg("0 0 44 420", `<g fill="#3C1804"><path d="M2 8Q22 -8 42 8V366L22 422L2 366Z" opacity=".13" stroke="#3C1804" stroke-width="10" stroke-linejoin="round" transform="translate(13 11)"/><path d="M2 8Q22 -8 42 8V366L22 422L2 366Z" opacity=".2" transform="translate(11 9)"/></g><path d="M22 420L42 366H2Z" fill="#F0D9A8"/><path d="M22 420L29 400H15Z" fill="#22262E"/><path d="M2 56H42V368H2Z" fill="#E8502F"/><path d="M2 56H14V368H2Z" fill="#FF7A52"/><path d="M31 56H42V368H31Z" fill="#B83719"/><path d="M1 34H43V60H1Z" fill="#C9CCD3"/><path d="M1 42H43M1 51H43" stroke="#9A9EA8" stroke-width="2"/><path d="M2 34V16Q2 0 22 0T42 16V34Z" fill="#F2A3A0"/>`, "pencil");

const step1 = `<div class="pic p1" aria-hidden="true"><div class="win">${dots}<span class="cmd"><i>&gt;</i> /consult <q>Drop the free plan, or keep it?</q></span></div>${folder}<div class="prompt"><b>PROMPT.txt</b><s></s><s></s><s></s><s></s></div></div>`;
const step2 = `<div class="pic p2" aria-hidden="true"><div class="chat back2"><b></b></div><div class="chat"><b>Another AI</b><div class="drop">${FILES.map((f) => `<span class="chip">${f}</span>`).join("")}</div><div class="box"><span>Drop the free plan, or keep it?</span><i class="send">${up}</i></div></div>${hand("r")}</div>`;
const step3 = `<div class="pic p3" aria-hidden="true"><div class="ans a"><b>Another AI</b><u>Keep it.</u><s></s><s></s></div><div class="ans b"><b>A third AI</b><u>Drop it.</u><s></s><s></s></div><div class="laptop"><div class="win">${dots}<span class="cmd"><i>&gt;</i> the answers are in</span></div><div class="deck"></div></div>${hand("l")}${hand("r")}</div>`;

const check = `
<div class="check"><p class="lead">The other models can be wrong too, so Claude also checks the quotes they cite.</p>
<p>In the worked example that ships with /consult, both answers cite the March report. One of them quotes words that are not in it.</p>
<figure class="proof" aria-labelledby="ex-cap"><div class="pair">
  <div class="entry found">
    <p class="cite"><span class="who">Answer A cites</span><span class="strip">“Orders in March: 12,400”</span></p>
    <p class="verdict">${tick}<span><b>FOUND</b> in the file it cites</span></p>
    <div class="file"><span class="name">01-march-report.md</span><i class="ghost g1"></i><span class="row"><span class="ln" aria-hidden="true">3</span><mark>Orders in March: 12,400</mark></span><i class="ghost g2"></i><i class="ghost g3"></i></div>
  </div>
  <div class="entry miss">
    <p class="cite"><span class="who">Answer B cites</span><span class="strip"><span class="struck">“12,400 new customers in March”</span></span></p>
    <p class="verdict">${cross}<span><b>MISS:</b> those words are not in the file it cites.</span></p>
    <div class="file"><span class="name">What 01-march-report.md says, on line 7:</span><i class="ghost g1"></i><i class="ghost g3"></i><span class="row"><span class="ln" aria-hidden="true">7</span><span class="real">New customers in March: 1,310</span></span><i class="ghost g2"></i></div>
  </div></div>
  <figcaption id="ex-cap">From the worked example that ships with /consult. The example is made up, and one quote is planted on purpose. Type <code>/consult dry run</code> after installing to try the worked example.</figcaption>
</figure></div>`;

// four things from the desk: the pair, a line that looks like a key, a quote on a file, two answers that differ
const obj = (inner) => svg("0 0 96 72", inner, "obj");
const leafAt = (x, y, rot, band, inner, w = 40, h = 52) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="1.500" y="2.500" width="${w}" height="${h}" rx="2.500" fill="#3A1C0C" opacity=".22"/><rect width="${w}" height="${h}" rx="2.500" fill="#fff" stroke="#E2D2B0"/>${band ? `<path d="M0 10V2.500Q0 0 2.500 0H${w - 2.5}Q${w} 0 ${w} 2.500V10Z" fill="${band}"/>` : ""}${inner}</g>`.replace(/(\.\d)00/g, "$1");
const ln = (x, y, w, c = "#CFC5B2") => `<rect x="${x}" y="${y}" width="${w}" height="3.4" rx="1.7" fill="${c}"/>`;
const PICS = [
  obj(`<svg x="2" y="6" width="92" height="60" viewBox="0 0 64 40"><use href="#pair"/></svg>`),
  obj(leafAt(18, 7, -3, "#1F7674", ln(6, 17, 28) + `<rect x="4" y="25" width="32" height="11" rx="2" fill="#FBD9D2"/>` + ln(7, 29, 25, "#B42318") + ln(6, 42, 20), 44, 56) + `<g fill="none" stroke="#B9741A" stroke-width="5"><circle cx="66" cy="27" r="9"/><path d="M66 36V62M66 52h8M66 60h6" stroke-linecap="round"/></g>`),
  obj(leafAt(12, 6, 0, "", ln(7, 9, 40) + `<rect x="5" y="18" width="50" height="10" rx="1.500" fill="#FFD257"/>` + ln(8, 21.3, 42, "#2A1B14") + ln(7, 35, 44) + ln(7, 44, 28), 62, 56) + `<path d="M62 50L71 59L88 38" fill="none" stroke="#1F7674" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`),
  obj(leafAt(6, 10, -5, "#3A3F5C", `<rect x="4" y="16" width="30" height="8" rx="1.500" fill="#FFD257"/>` + ln(6, 30, 26) + ln(6, 38, 18)) + leafAt(52, 7, 5, "#3A3F5C", ln(6, 17, 26) + `<rect x="4" y="27" width="30" height="8" rx="1.500" fill="#FFD257"/>` + ln(6, 41, 18)))];
const JOBS = ["Claude gathers the one to six files that matter and writes one prompt, the same for every AI you ask.",
  "Before you hand anything over, its script looks for known credential patterns in the prompt and in common text files. The scan can miss sensitive material.",
  "When the answers come back, Claude checks the quotes they cite against your files.",
  "With two or more answers, Claude shows you where they differ and what your files support."];
const why = `<section id="why"><div class="wrap"><div class="board">${svg("0 0 200 64", `<rect x="34" y="31" width="132" height="32" rx="9" fill="#281004" opacity=".2"/><rect x="36" y="30" width="128" height="31" rx="8" fill="#281004" opacity=".3"/><path d="M62 22Q62 2 100 2T138 22V30H62Z" fill="#8F939E"/><circle cx="100" cy="15" r="6" fill="#4A2A16"/><rect x="36" y="26" width="128" height="32" rx="8" fill="#C9CCD3"/><rect x="36" y="26" width="128" height="9" rx="4.500" fill="#E6E8EC"/><path d="M40 52H160" stroke="#8F939E" stroke-width="3"/>`.replace(/(\.\d)00/g, "$1"), "clamp")}<div class="page">
  <h2>Why not just copy the files across yourself?</h2>
  <p class="lead">You can, and you still attach the files and paste the prompt yourself. /consult does these parts for you:</p>
  <ul class="jobs">${JOBS.map((t, i) => `<li>${PICS[i]}<span>${t}</span></li>`).join("")}</ul>
  <h3 id="free">Why not a free one?</h3>
  <p>OpenAI’s <a href="https://github.com/openai/codex-plugin-cc">Codex plugin</a> and Trail of Bits’ <a href="https://github.com/trailofbits/skills/tree/main/plugins/second-opinion">second-opinion</a> are free to install and review your code changes from Claude Code, with no pasting. The Codex plugin can also question your design choices. <a href="https://github.com/BeehiveInnovations/pal-mcp-server">PAL</a> is free to install too, and can ask several models you have set up for their opinions. Each needs its own setup first. If one of them fits, start there.</p>
  <p>Use /consult to get outside opinions on a hard decision from chat apps, with the files you choose. Claude checks the quotes each answer cites against your files, and flags any it can’t check.</p>
</div></div></div></section>`;

// The words Claude wrote at the end of a real dry run of /consult 1.0.2 on 2026-12-26, shortened.
const result = `<section id="result"><div class="wrap"><div class="sheet">
  <h2>What you get back</h2>
  <p class="lead">A small shop asks: is this blog post ready to publish? Two answers come back, and they disagree. This is what Claude wrote after checking both, shortened.</p>
  <div class="report">
    <p class="verd"><b>The files support Model A.</b> The March report lists 12,400 orders and 1,310 new customers.</p>
    <ul><li><b>Model A says not ready:</b> it says 12,400 is orders. All 3 of its quotes were found.</li>
    <li><b>Model B says ready:</b> it says 12,400 is new customers. 1 of its 3 quotes was not found, and its verdict depends on that one: it cites the report for words that appear only in the draft.</li></ul>
    <p><b>Neither answer pointed this out:</b> “almost three times February” is true of orders (2.8 times), but not new customers (2.3 times). Fixing only the headline would leave this wrong.</p>
    <p><b>What the verdict rests on:</b> the report’s labels being right. To test that, look up both March figures in the shop’s dashboard. If they match the report, the draft needs correcting.</p>
  </div>
  <p class="src">From a run of <code>/consult dry run</code> on December 26, 2026, with version 1.0.2. The skill’s instructions did not tell Claude which answer the files support. The example is made up, both answers included, and one quote is wrong on purpose.</p>
</div></div></section>`;

export const main = `${defs}
<div class="first"><div class="wrap">
  <h1><span>Stuck on a big decision in Claude Code?</span> <span>Get a second opinion from another AI.</span></h1>
  <p class="lede">/consult is an add-on (a “skill”) for Claude Code, Anthropic’s coding tool. Use it when one model and one conversation may not be enough.</p>
  ${hero}
  <div class="buyblock">
    <p class="price"><b>$29</b>, one-time, plus sales tax where it applies.</p>
    <a class="btn" data-cta="hero" href="${BUY}">Buy /consult for $29</a>
    <p class="refund">Refund within 14 days, no questions.</p>
  </div>
  <div class="fine"><p class="till">Stripe’s payment page will show our company name, Skylark Creations LLC.</p>
  <p>A zip download. The script is tested on Apple silicon Macs, Windows and Linux.</p>
  <p>Needs Claude Code on your own computer, not a phone, and Node.js 18 or newer.</p></div>
</div></div>
${result}
<section id="how"><div class="wrap">
  <h2>How a consult goes</h2>
  <p class="lead">Claude puts one to six files in a folder and writes one prompt. You paste the prompt and attach the files in any AI chat app that can read your files and lets you copy its reply, then bring the answers back, and Claude compares them with your files.</p>
  <ol class="steps">
    <li>${step1}<div class="card"><b>Pack.</b> Type <code>/consult</code> and the decision you are stuck on. Claude gathers one to six files, writes one prompt, and gives you the path to each: the folder and the prompt.</div></li>
    <li>${step2}<div class="card"><b>Ask.</b> Start a new chat in each AI app you choose. Drag in the files, paste the same prompt, and save each answer to your Downloads folder.</div></li>
    <li>${step3}<div class="card"><b>Bring it back.</b> Tell Claude the answers are in. It checks the quotes they cite, tells you which it could not check, and shows you what each answer recommends. With two or more answers, it also shows where they differ and what your files support.</div></li>
  </ol>
  <p class="same">The step pictures use the made-up example from the top of the page.</p>
</div></section>
${why}
<section id="check"><div class="wrap">${check}
  <p class="again">Want another round? With two or more answers, Claude can write a follow-up prompt for each chat, asking that model to assess the other answers.</p>
</div></section>
<section id="when"><div class="wrap"><div class="pad">${pencil}
  <h2>When to use it</h2>
  <p class="lead">When a decision is about to rest on one model’s reading: a spend, keep or kill call, a design that failed review twice, a number still flat after two fixes. If the code, the data or a search can answer it, it is not a consult.</p>
  <p>Two models agreeing is weak evidence, because models can share a mistake. Where they differ is where /consult looks first.</p>
  <p>The check matches text, not meaning: a reworded quote is not found, and a found quote can still be used to claim something the file does not say. Claude reads each claim beside its quote for that.</p>
</div></div></section>
<section id="details"><div class="wrap"><div class="papers">
  <div class="need"><h2>What you need</h2>
  <ul><li>Claude Code on your own computer: the Claude desktop app’s Code tab in a Local session, or Claude Code in a terminal.</li>
  <li>Node.js 18 or newer.</li>
  <li>A home folder whose path has no apostrophe. /consult does not support home paths with an apostrophe, such as C:\\Users\\O’Brien.</li>
  <li>One or more other AI chat apps you already use that accept file attachments.</li></ul></div>
  <div class="tested"><h2>How it was checked</h2>
  <p>The /consult 1.0.2 self-test passed 182 of 182 checks.</p>
  <p>A reviewer from another AI company, OpenAI’s Codex, reviewed the package in eight rounds before its first release, plus a round on macOS. It reviewed the 1.0.1 update in five more rounds.</p>
  <p>Before the first release, fresh Claude agents ran the original worked example and reported what in the instructions confused them.</p>
  <p>The install, self-test and dry-run commands pass automated tests on macOS (Apple silicon), Windows and Linux. In Claude Code, the 1.0.1 dry run passed an automated test on an Apple silicon Mac, and the 1.0.2 dry run ran on Windows.</p></div>
  <div id="faq"><h2>Questions</h2>
@@FAQ@@</div>
</div></div></section>
<section id="get"><div class="wrap"><div class="offer">
  ${svg("0 0 1000 60", `<path d="M0 60V26Q0 4 24 4H300q16 0 26 14l12 18q8 12 24 12H976q24 0 24 24" fill="url(#fB)"/>`, "tab", 'preserveAspectRatio="none"')}
  <div class="inside"><div class="what"><h2>Get /consult</h2>
    <h3>What you get</h3>
    <p>A zip with the skill: its instructions, one script with its own self-test, and a made-up worked example.</p>
    <p>Install once: unzip it, run the install command and the self-test, or paste the prompt from its README into Claude Code.</p></div>
  <div class="tag"><i class="hole" aria-hidden="true"></i><p class="big">$29</p><p>one-time, plus sales tax where it applies.</p>
    <a class="btn" data-cta="final" href="${BUY}">Buy /consult for $29</a>
    <p>Refund within 14 days, no questions.</p>
    <p class="till">Stripe’s payment page will show our company name, Skylark Creations LLC.</p></div></div>
</div></div></section>
<section id="also"><div class="wrap">
  <h2>Also: copywriting</h2>
  <p>Claude drafts your product copy, and a fresh Claude session or an outside AI chat you use checks its claims against your evidence. A skill for Claude Code, $29, one-time, plus sales tax where it applies.</p>
  <p><a href="/copywriting">See how copywriting works</a></p>
</div></section>
`;

export const css = String.raw`
:root{--cream:#FFF4DC;--ink:#2A1B14;--soft:#5F4A3B;--yellow:#FFD257;--teal:#1F7674;--indigo:#3A3F5C;--screen:#20222E;--bar:#31344A;--red:#B42318;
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
.lead{font-size:clamp(1.1rem,1rem + .5vw,1.35rem);line-height:1.5;max-width:40em;text-wrap:pretty}
header.site{position:relative;z-index:3;background:rgba(21,8,4,.55)}header.site .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;height:48px;font-size:min(1.0625rem,4.35vw)}
header.site nav{display:flex;gap:16px}header.site a{color:var(--cream)}.brand{font-weight:800;text-decoration:none;white-space:nowrap}.brand span{color:var(--yellow)}
.btn{display:block;text-align:center;font-weight:800;font-size:1.125rem;line-height:1.2;background:linear-gradient(#FFDD7A,#FFC83A);color:var(--ink);text-decoration:none;padding:15px 24px;border-radius:8px;box-shadow:inset 0 1px 0 #FFF0BF,0 3px 0 #A86C10,0 10px 18px rgba(18,6,2,.5)}
.btn:hover{background:linear-gradient(#FFE79B,#FFD257)}.btn:active{transform:translateY(2px);box-shadow:inset 0 1px 0 #FFF0BF,0 1px 0 #A86C10}

/* the first screen. In the picture, 13f is 13 units but never under 12 px. */
.first{position:relative;overflow:clip;background:radial-gradient(90% 60% at 62% 52%,rgba(255,190,110,.26),transparent 70%),linear-gradient(rgba(21,8,4,.72),rgba(21,8,4,.25) 45%,rgba(21,8,4,.5))}
.first .wrap{display:flex;flex-direction:column}
h1{color:var(--cream);font-size:min(1.8rem,7.3vw);line-height:1.07;text-shadow:0 2px 8px rgba(20,7,3,.8);margin:10px 0 8px}h1 span{display:block}
.lede{font-size:.97rem;line-height:1.4;margin:0 0 6px;text-shadow:0 1px 4px rgba(20,7,3,.9)}
.stage{margin:0 calc(var(--pad)*-1);height:clamp(420px,100svh - 386px,500px);container-type:size;position:relative}
.stage .scene,.stage figcaption{--tall:477;--u:min(100cqw/364,100cqh/var(--tall));width:360u;margin:0 auto}
.stage figcaption{height:22u;display:flex;justify-content:space-between;align-items:center;font-size:max(13px,13.5u);line-height:1;text-shadow:0 1px 4px #140703}
.play{font:inherit;font-weight:700;color:var(--yellow);background:none;border:0;padding:8px 4px;margin:-8px 0;text-decoration:underline;text-underline-offset:.2em;cursor:pointer;min-width:5.4em;text-align:right}
.scene{position:relative;height:455u;color:var(--ink);font-size:14f;line-height:1.24}
.scene>*,.pic>*{position:absolute}.scene p{margin:0}
.win{background:var(--screen);border:2u solid #101116;border-radius:9u;box-shadow:0 0 0 1px #595D6E,var(--drop);color:#F4EFE6;overflow:hidden}
.win>b{display:block;background:var(--bar);text-align:center;font-size:13.5f;line-height:22u;height:22u}
.dots{position:absolute;left:10u;top:8u;width:6u;height:6u;border-radius:50%;background:#E86A5A;box-shadow:10u 0 #F0BE4B,20u 0 #6CBF6A}
.cmd{display:block;font-family:var(--mono);font-size:14f;padding:5u 10u;color:var(--yellow)}.cmd i{font-style:normal;color:#A9AECB}.cmd q{quotes:none;color:#F4EFE6}
.w1{left:8u;top:0;width:344u;height:112u}
.cart{position:absolute;left:8u;top:29u;width:124u;height:66u;background:#FFFDF6;color:var(--ink);border-radius:5u;font-size:13.2f;line-height:1.12}.cart .mugs{position:absolute;left:7u;top:7u;width:44u;height:24u}.cart span{position:absolute;left:57u;top:5u;width:64u}.cart strong{position:absolute;left:8u;right:8u;bottom:4u;border-top:1u solid #DCCBA6;padding-top:3u;font-size:15f;display:flex;justify-content:space-between;align-items:baseline}.cart em,.done em{font-style:normal;font-size:20f;font-weight:800;line-height:1}.cart em{color:var(--red)}
.ask1{position:absolute;left:140u;right:6u;top:27u;font-size:14.5f;line-height:1.16}.tries{display:flex;gap:5u;font-size:13.5f;color:#C9CCDD}.tries span{text-decoration:line-through 2u #FF8A75}.ask1 .q{margin:4u 0 0;font-weight:800;font-size:17f;color:#fff;white-space:nowrap}.ask1 .cmd{padding:7u 0 0;font-size:15f}
.folder{position:absolute;left:12u;top:105u;width:184u;height:98u;transform:rotate(-1.5deg)}.folder::before{content:"";position:absolute;left:5u;right:5u;top:26u;bottom:2u;border-radius:8u;box-shadow:0 3px 4px rgba(18,6,2,.5),0 10px 18px rgba(18,6,2,.6)}
.folder>*{position:absolute;left:0;width:100%}.fb{top:0;height:100%}.ff{bottom:0;height:44u}
.slip{background:var(--paper);border-radius:3u;font-weight:700;font-size:13.4f;line-height:15.5u;padding:0 7u;height:60u;box-shadow:0 1px 3px rgba(18,6,2,.4);white-space:nowrap}
.folder .slip{width:162u;left:6u;top:-11u;height:60u;padding-top:3.8u;transform:rotate(-1deg)}.folder .s1,.folder .s2,.folder .s3{padding-top:.8u}.folder .s1{left:15u;top:7.5u;transform:rotate(.8deg)}.folder .s2{left:7u;top:23u;transform:rotate(-.7deg)}.folder .s3{left:14u;top:38u;height:46u;transform:rotate(.6deg)}
.prompt{position:absolute;left:208u;top:102u;width:142u;height:96u;background:linear-gradient(#fff,#F1ECE2);border-radius:5u;box-shadow:var(--drop);transform:rotate(1.6deg);overflow:hidden}
.prompt>b{display:block;background:var(--teal);color:#fff;font-size:13.5f;line-height:23u;padding:0 10u}.prompt .ask{display:block;padding:7u 10u;font-size:15.5f;line-height:1.2;font-weight:700}
.say{display:flex;align-items:center;justify-content:space-between;color:var(--cream);font-weight:700;text-align:center;text-shadow:0 1px 5px #140703}
.down{width:13u;height:20u;color:var(--yellow);flex:none}
.say.one{left:6u;top:204u;width:348u;font-size:15f;line-height:1.17;white-space:nowrap}.say em{display:block;font-style:normal;font-weight:600;font-size:14f}.say.one .down{width:19u;height:34u}
.say.two{left:65u;top:348u;width:230u;font-size:14.6f;white-space:nowrap}
.chat{top:258u;width:172u;height:85u;background:#FBF8F1;border-radius:10u;box-shadow:var(--drop)}.chat>b{display:block;background:var(--indigo);color:#fff;font-size:13.2f;white-space:nowrap;line-height:24u;padding:0 10u;border-radius:10u 10u 0 0}
.chat p{padding:5u 10u;font-size:14.5f;line-height:1.2}.chat.a{left:4u}.chat.b{left:184u}.chat strong{font-weight:800}
.clip{position:absolute;right:6u;top:2u;width:32u;height:20u}
.tick{color:var(--teal)}.scene .chat>b{font-size:14f}
.ans{top:346u;width:46u;height:60u;background:var(--paper);border-radius:4u;box-shadow:var(--drop);text-align:center;padding-top:1u}.ans b{font-weight:800}.ans s:first-child{height:7u;background:var(--yellow)}.scene .ans s{margin:5u 6u 0;height:4u}.ans.a{left:16u;transform:rotate(-3deg)}.ans.b{left:298u;transform:rotate(3deg)}
.laptop{left:12u;top:373u;width:336u}.laptop .win{border-width:4u;height:78u}.done{display:flex;align-items:center;gap:8u;margin:5u 6u 0;height:40u;padding:0 8u;border-radius:5u;background:#FFFDF6;color:var(--ink);font-size:14f;line-height:1.12}.done .mugs{width:44u;height:24u;flex:none}.done strong{flex:1;display:flex;justify-content:flex-end;align-items:center;gap:7u;font-size:16f}.done s{color:var(--red);text-decoration-thickness:2u;font-weight:600}.done .tick{width:26u;height:23u;flex:none}
.scene .done{gap:6u}.done span{width:118u;font-size:12.5f}.done em{font-size:16f;line-height:1.1;text-align:left}.fix{color:var(--yellow)}.code{display:none;position:absolute;left:14u;right:14u;top:29u}.rolling .code{display:grid;gap:4u}.code i{height:7u;border-radius:4u;background:linear-gradient(90deg,#6FA8DC 0 22%,transparent 0 25%,#AEB4CF 0 60%,transparent 0 63%,#E9A15B 0 78%,transparent 0);transform-origin:0 50%}.code .bad{background:linear-gradient(90deg,#FF8A75 0 30%,transparent 0 33%,#FF8A75 0 72%,transparent 0);margin-left:24u}.scan{position:absolute;left:-6u;right:-2u;top:-3u;height:13u;border-radius:4u;background:rgba(255,210,87,.28);border:1.5u solid var(--yellow)}.code .good{background:linear-gradient(90deg,#8CE0A0 0 30%,transparent 0 33%,#8CE0A0 0 58%,transparent 0);margin-left:24u}
.deck{height:170u;margin:0 -8u;border-radius:0 0 12u 12u;background:repeating-linear-gradient(90deg,#2E3038 0 20u,transparent 20u 24u) 12u 6u/calc(100% - 24u) 13u no-repeat,repeating-linear-gradient(90deg,#2E3038 0 20u,transparent 20u 24u) 12u 23u/calc(100% - 24u) 13u no-repeat,repeating-linear-gradient(90deg,#2E3038 0 20u,transparent 20u 24u) 12u 40u/calc(100% - 24u) 13u no-repeat,linear-gradient(#9FA2AC,#9FA2AC) 50% 62u/104u 70u no-repeat,linear-gradient(#AEB0B8,#D5D6DB);box-shadow:var(--drop)}
.hand{width:0;height:0;left:58u;top:499u}.hand.r{left:302u}.hand svg{position:absolute;left:-31u;top:-17u;width:252u;height:554u;overflow:visible;transform:rotate(9deg);transform-origin:31u 17u}.hand.l svg{transform:scaleX(-1) rotate(9deg)}
.carry{left:0;top:0;width:360u;height:200u;visibility:hidden}.rolling .carry{visibility:visible}
.buyblock{position:sticky;bottom:0;z-index:2;margin:0 calc(var(--pad)*-1);padding:8px var(--pad) 10px;background:#1C0D07;box-shadow:0 -3px 8px rgba(20,7,3,.5);text-align:center}
.price{margin:0 0 6px;font-size:1rem;line-height:1.3}.price b{font-weight:800}.refund{margin:8px 0 0;font-size:.97rem;line-height:1.3;font-weight:600}
.fine{font-size:.95rem;line-height:1.45;color:#EBD9BC;padding:12px 0 22px;background:#1C0D07;margin:0 calc(var(--pad)*-1);padding-inline:var(--pad);position:relative;z-index:1}.fine p{margin:0 0 .5rem}
/* phones: the laptop is only its screen, and the hands leave when their work is done */
@media (max-width:33.99rem){.stage figcaption{padding:0 8u}.scene .deck{display:none}.stage:not(.rolling) .hand{display:none}.btn{padding:14px 24px}}
/* short phones: the picture keeps its full size and runs on below the first screen, with the Buy bar always in reach */
@media (max-width:33.99rem) and (max-height:805px){h1{font-size:min(1.66rem,6.75vw);margin:6px 0}.lede{margin:0 0 3px}.stage{height:131vw}.btn{padding:12px 24px}.buyblock{padding-top:7px}.refund{margin-top:6px}}
@media (min-width:34rem){.stage .scene,.stage figcaption{--tall:577}.scene{height:555u}}
@media (min-width:34rem) and (max-width:59.99rem){h1{font-size:2.4rem}.stage{height:min(100svh - 330px,800px);min-height:520px}.buyblock{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 20px}.price,.refund{margin:0}}
@media (min-width:60rem){
 header.site .wrap{height:64px}
 .first .wrap{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:1fr auto auto auto 1.3fr;column-gap:56px;min-height:calc(min(100svh,860px) - 64px)}
 h1{grid-area:2/1;font-size:clamp(2.3rem,4.1vw,3.6rem);line-height:1.06;margin:0 0 20px}
 .lede{grid-area:3/1;font-size:1.2rem;line-height:1.5;margin:0 0 24px;max-width:31em}
 .buyblock,.fine{background:none;box-shadow:none;margin:0;padding:0;position:static;text-align:left}
 .buyblock{grid-area:4/1}.buyblock .btn{display:inline-block;font-size:1.25rem;padding:17px 30px}.price{font-size:1.15rem;margin:0 0 12px}.price b{font-size:1.9rem;letter-spacing:-.02em}.refund{font-size:1.08rem;margin:12px 0 0}
 .fine{grid-area:5/1;padding-top:16px;max-width:38em}
 .stage{grid-area:1/2/6/3;margin:0;height:calc(min(100svh,860px) - 72px);width:calc((min(100svh,860px) - 72px)*.66)}
}

/* what comes back: Claude's final message on a sheet of paper */
.sheet{background:var(--paper);color:var(--ink);box-shadow:var(--drop);border-radius:5px;max-width:62rem;margin:0 auto;padding:clamp(24px,4vw,48px) clamp(18px,4.5vw,60px)}.sheet h2{margin-bottom:.35em}.sheet .lead{font-weight:600;margin:0 0 20px}
.report{border-left:5px solid var(--teal);background:#fff;padding:20px clamp(16px,3vw,28px) 8px;line-height:1.5}.report .verd{font-size:clamp(1.1rem,1rem + .5vw,1.3rem)}.report ul{margin:0 0 1rem;padding-left:1.15rem}.report li{margin:0 0 .6rem}.sheet .src{margin:16px 0 0;color:var(--soft)}
#result{padding-bottom:clamp(48px,7vw,88px)}
.page h3{font-size:1.35rem;margin:26px 0 .4em}.page a{color:#1B5F5D}.page a:focus-visible{outline-color:var(--teal)}.page p:last-child{margin-bottom:.6rem}

/* how a consult goes */
section{padding:clamp(48px,7vw,88px) 0 0}
#how,#why{padding-bottom:0}
#how{overflow-x:clip;background:linear-gradient(rgba(21,8,4,.6),rgba(21,8,4,.35))}
.steps{list-style:none;margin:clamp(24px,4vw,44px) 0 0;padding:0;display:grid;gap:36px}
.steps li{container-type:inline-size;max-width:440px;width:100%;margin:0 auto}
.pic{--u:calc(100cqw/320);position:relative;height:236u;color:var(--ink);font-size:14u;line-height:1.25}
.card{position:relative;background:var(--paper);color:var(--ink);padding:20px 22px 22px;border-radius:5px;box-shadow:var(--drop);line-height:1.5}.card>b{display:block;font-size:1.5rem;font-weight:800;letter-spacing:-.015em;line-height:1.2;margin:0 0 4px}
.steps li:nth-child(1) .card{transform:rotate(-.6deg)}.steps li:nth-child(2) .card{transform:rotate(.5deg)}.steps li:nth-child(3) .card{transform:rotate(-.3deg)}
.p1 .win{left:6u;top:0;width:308u;height:130u}.p1 .cmd{padding:24u 12u;line-height:1.3}
.p1 .folder{left:12u;top:104u;width:184u;height:116u}.p1 .ff{height:58u}.p1 .prompt{left:212u;top:96u;width:96u;height:124u}
.prompt s,.ans s{display:block;height:5u;border-radius:3u;background:#CFC5B2;margin:12u 12u 0}.prompt s:last-child,.ans s:last-child{width:45%}
.p2 .chat{left:14u;top:8u;width:292u;height:214u}.p2 .back2{left:34u;top:0;width:280u;height:120u;transform:rotate(2deg);background:#DAD6CC}.p2 .chat>b{text-align:center;height:24u}
.drop{margin:8u 12u 0;border:2u dashed #7C86B5;border-radius:9u;background:#DDE3F2;padding:7u 8u;display:grid;gap:4u;justify-items:start}.chip{background:var(--paper);font-weight:700;font-size:13u;line-height:19u;border-radius:4u;padding:0 7u;white-space:nowrap;box-shadow:0 1px 3px rgba(18,6,2,.4)}
.box{margin:8u 12u 0;border:1.5u solid #B9B2A3;border-radius:9u;background:#fff;padding:8u 44u 8u 10u;position:relative;min-height:50u}.send{position:absolute;right:8u;bottom:8u;width:32u;height:32u;border-radius:50%;background:var(--indigo);color:#fff;display:grid;place-items:center}.send svg{width:17u;height:17u}
.p2 .hand{left:280u;top:211u;z-index:1}
.p3 .ans{top:6u;width:132u;height:150u;font-size:15u;line-height:1.2;text-align:left;padding:10u 12u}.p3 .ans>b{display:block;font-size:16u;line-height:1}.p3 .ans u{display:block;text-decoration:none;font-weight:800;background:var(--yellow);margin:6u -4u 0;padding:3u 4u;border-radius:3u}.p3 .ans s{margin:9u 0 0}.p3 .ans.a{left:20u}.p3 .ans.b{left:168u}
.same{margin:22px 0 0;font-size:1rem}.p3 .laptop{left:26u;top:120u;width:268u}.p3 .win{height:72u}.p3 .cmd{padding:24u 0 0;text-align:center;font-size:13u}.p3 .deck{height:36u}
.p3 .hand{left:22u;top:96u}.p3 .hand.r{left:298u}
.pic .hand svg{transform:rotate(27deg)}.pic .hand.l svg{transform:scaleX(-1) rotate(27deg)}.p2,.p3{clip-path:inset(-24px -60px -12px -60px)}.card{z-index:1}
@media (min-width:60rem){.steps{grid-template-columns:repeat(3,1fr);gap:32px}.steps li{display:flex;flex-direction:column}.card{flex:1}}


/* why not do it by hand: a clipboard with four jobs on it */
.board{position:relative;max-width:62rem;margin:0 auto;background:linear-gradient(#A8652E,#8A4E20);border-radius:16px;padding:46px clamp(10px,2vw,22px) clamp(12px,2vw,22px);box-shadow:var(--drop)}
.clamp{position:absolute;left:50%;top:-18px;width:190px;height:61px;margin-left:-95px}
.page{background:var(--paper);color:var(--ink);border-radius:3px;padding:clamp(30px,4vw,48px) clamp(18px,4.5vw,60px) clamp(14px,2.4vw,28px);box-shadow:0 2px 5px rgba(40,16,4,.45)}.page h2{font-size:clamp(1.7rem,1.2rem + 1.9vw,2.5rem);margin:0 0 .35em}.page .lead{font-weight:700;margin:0 0 10px}
.jobs{list-style:none;margin:0;padding:0}.jobs li{display:grid;grid-template-columns:clamp(72px,11vw,104px) 1fr;gap:clamp(14px,2.6vw,32px);align-items:center;padding:14px 0;border-top:2px solid #E6D6B4;font-size:clamp(1.06rem,1rem + .35vw,1.25rem);line-height:1.42}.obj{display:block;width:100%}

/* the quote check */
.check .lead{font-size:clamp(1.5rem,1.1rem + 1.8vw,2.3rem);font-weight:800;line-height:1.15;letter-spacing:-.015em;max-width:24em;margin:0 0 .5em;text-wrap:balance}
.proof{margin:28px 0 0}.pair{display:grid;gap:34px}
.entry{display:flex;flex-direction:column}.entry p{margin:0}.who{display:block;font-weight:700;margin:0 0 6px}
.strip{display:inline-block;position:relative;z-index:1;background:var(--yellow);color:var(--ink);font-weight:700;font-size:clamp(1.12rem,1rem + .8vw,1.5rem);line-height:1.25;padding:.55em .7em;box-shadow:var(--drop);transform:rotate(-1deg)}.miss .strip{background:#FFF8E6;transform:rotate(.8deg)}
.struck{background:linear-gradient(var(--red),var(--red)) 0 56%/100% .16em no-repeat;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.verdict{display:flex;align-items:center;gap:12px;padding:14px 4px;font-size:1.1rem;line-height:1.3;font-weight:600}.verdict b{font-weight:800;font-size:1.35rem;letter-spacing:.01em}.verdict svg{width:34px;height:32px;flex:none}.found .tick{color:#7FD6CF}.found .verdict b{color:#9BE3DC}.miss .cross{color:#FF9B8A}.miss .verdict b{color:#FFB3A5}
.file{background:linear-gradient(#fff,#F5EFE2);color:var(--ink);border-radius:5px;box-shadow:var(--drop);padding:14px 18px 22px;flex:1;font-family:var(--mono);font-size:clamp(1rem,.95rem + .35vw,1.2rem);overflow-wrap:anywhere}.file .name{display:block;color:var(--soft);border-bottom:1px solid #DCCBA6;padding-bottom:8px;margin-bottom:14px;font-size:1rem}
.row{display:flex;gap:14px;padding:4px 0}.ln{color:var(--soft)}.file mark{background:linear-gradient(#FFE08A,#FFE08A) 0 0/100% 100% no-repeat;color:inherit;padding:0 .2em;margin:0 -.2em}.real{font-weight:400;text-decoration:underline 3px var(--teal);text-underline-offset:5px}
.ghost{display:block;height:8px;border-radius:4px;background:#E3DAC6;margin:10px 0 10px 26px;width:62%}.g2{width:78%}.g3{width:48%}
.proof figcaption{margin:24px 0 0;max-width:48em}
.again{margin:40px 0 0;max-width:44em}
@media (min-width:52rem){.pair{grid-template-columns:1fr 1fr;gap:40px}}

/* when to use it: a yellow legal pad */
.pad{--m:clamp(22px,7vw,92px);position:relative;color:var(--ink);background:linear-gradient(#B4521F,#B4521F) 0 0/100% 18px no-repeat,linear-gradient(#E38C7A,#E38C7A) var(--m) 0/2px 100% no-repeat,#FFE89C;border-radius:6px 6px 3px 3px;box-shadow:var(--drop);padding:52px clamp(18px,5vw,72px) 32px calc(var(--m) + clamp(14px,3vw,36px))}
.pencil{display:none}.pad p{max-width:40em}.pad .lead{font-weight:600}
@media (min-width:60rem){.pad{margin:0 5%}.pad .lead{max-width:33em}.pencil{display:block;position:absolute;right:54px;top:-34px;width:38px;overflow:visible;transform:rotate(14deg)}}

/* the details */
.papers{background:var(--paper);color:var(--ink);box-shadow:var(--drop);border-radius:5px;padding:clamp(24px,4vw,44px);display:grid;gap:36px;font-size:1rem;line-height:1.5}
.papers h2{font-size:1.35rem;margin:0 0 .6em}.papers p,.papers li{margin:0 0 .65rem}.papers ul{margin:0;padding-left:1.1rem}.papers a{color:#1B5F5D}.papers .tested p:first-of-type{font-weight:700}
details{border-top:1px solid #DCCBA6}details:last-of-type{border-bottom:1px solid #DCCBA6}summary{cursor:pointer;font-weight:700;padding:.7rem 0}.papers a:focus-visible,.papers summary:focus-visible{outline-color:var(--teal)}details p{padding-right:.5rem}
@media (min-width:60rem){.papers{grid-template-columns:1fr 1.25fr 1.15fr;gap:48px}}

/* the buying moment: the folder, open, with a price tag on it */
.offer{color:var(--ink);max-width:62rem;margin:0 auto}.tab{display:block;width:100%;height:44px;margin-bottom:-12px}
.inside{position:relative;background:linear-gradient(#FFD064,#F0A834);border-radius:10px;box-shadow:0 3px 5px rgba(18,6,2,.5),0 20px 34px -2px rgba(18,6,2,.65);padding:clamp(22px,4vw,48px);display:grid;gap:28px}
.what h2{margin-bottom:.35em;font-size:clamp(2.1rem,1.5rem + 2.6vw,3.2rem)}h3{margin:0 0 .3em;font-size:1.15rem}.what p{font-size:1.08rem;max-width:32em}.what p:last-child{margin:0}
.tag{position:relative;background:var(--paper);border-radius:14px;padding:30px 24px 22px;text-align:center;box-shadow:0 8px 18px rgba(90,48,4,.45)}.tag p{margin:0 0 14px;line-height:1.35}.tag .btn+p{margin:14px 0 0;font-weight:700}.tag .till{margin:6px 0 0;font-size:.95rem}
.tag .big{font-size:4.6rem;font-weight:800;line-height:.95;letter-spacing:-.04em;margin:0 0 6px}.hole{position:absolute;left:50%;top:10px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#C78420;box-shadow:0 0 0 4px #E7D6B4}
.tag .btn:focus-visible{outline-color:var(--teal)}
@media (min-width:52rem){.inside{grid-template-columns:1.25fr 1fr;align-items:center;gap:48px}.tag{transform:rotate(1.2deg)}}
#also{padding-bottom:56px;font-size:1rem}#also .wrap{max-width:62rem}#also h2{font-size:1.35rem;margin-bottom:.4em}#also p{margin:0 0 .4rem}
footer{background:rgba(21,8,4,.8);padding:36px 0;font-size:1rem}footer p{margin:0 0 .4rem}
`;

export const js = String.raw`
(function(){
var d=document,fig=d.getElementById('picture'),box=fig.querySelector('.carry');
['.set .folder','.set .prompt'].forEach(function(s){box.appendChild(fig.querySelector(s).cloneNode(true))});
function u(n){return 'calc('+n+'*var(--u))'}function at(x,y){return u(x)+' '+u(y)}
var scene=fig.querySelector('.scene'),U;
function box4(s){var e=fig.querySelector(s);return {x:e.offsetLeft/U,y:e.offsetTop/U,w:e.offsetWidth/U,h:e.offsetHeight/U}}
// hands are placed by the point under the thumb; home is where the still picture has them
function hand(K,s,keys){var e=fig.querySelector(s),hx=e.offsetLeft/U,hy=e.offsetTop/U;K(s,'translate',keys.map(function(k){return [k[0],k[1]=='home'?at(0,0):at(k[1]-hx,k[2]-hy)]}))}
film(fig,15100,function(K){
  U=scene.offsetWidth/360;
  var pop='cubic-bezier(.3,1.7,.5,1)';
  // the problem
  [1,2,3].forEach(function(i){var t=100+i*420;K('.tries span:nth-child('+i+')','scale',[[t,'0'],[t+220,'1',pop]]);K('.tries span:nth-child('+i+')','textDecorationColor',[[t+250,'rgba(255,138,117,0)'],[t+400,'rgba(255,138,117,1)']])});
  K('.cart em','scale',[[700,'1'],[800,'1.25'],[950,'1'],[1120,'1'],[1220,'1.25'],[1370,'1'],[1540,'1'],[1640,'1.25'],[1790,'1']]);
  K.write('.ask1 .q',1800,2300);K.write('.ask1 .cmd',2700,3000);
  // the pack
  K('.set .folder','translate',[[2950,at(0,40)],[3300,at(0,0)]]);K.in('.set .folder',2950,200);
  [0,1,2,3].forEach(function(i){var t=3250+i*230;K('.set .s'+i,'translate',[[t,at(i%2?40:-10,-120)],[t+430,at(0,0)]]);K.in('.set .s'+i,t,100)});
  K('.set .prompt','translate',[[4250,at(0,60)],[4650,at(0,0)]]);K.in('.set .prompt',4250,200);K.write('.set .ask',4600,5100);
  // a person carries it to one chat, then the other
  var F=box4('.set .folder'),A=box4('.chat.a'),B=box4('.chat.b'),S=box4('.scene>.ans.a'),laptop=fig.querySelector('.deck').offsetHeight>0;
  var cy=F.y+F.h/2,grip=F.y+F.h-12,to=A.y+24+(A.h-24)/2,ax=A.x+A.w/2,bx=B.x+B.w/2,low=to+20,end=laptop?['home']:[60,900],endr=laptop?['home']:[300,900];
  fig.querySelector('.carry').style.transformOrigin=at(182,cy);
  K.in('.say.one',5650,300);
  K('.carry','opacity',[[5500,0],[5550,1,'linear'],[8050,1],[8200,0,'linear']]);
  K('.carry','translate',[[5750,at(0,0)],[6600,at(ax-182,to-cy)],[6950,at(ax-182,to-cy)],[7600,at(bx-182,to-cy)]]);
  K('.carry','scale',[[5750,'1'],[6600,'.42']]);
  hand(K,'.hand.l',[[4950,40,820],[5550,42,grip],[5750,42,grip],[6600,ax-60,low],[6950,ax-60,low],[7600,bx-60,low],[7900,bx-60,low],[8450,60,820],[8850,60,820],[9400,40,S.y-12],[9550,40,S.y-12],[10350,40,S.y+52],[laptop?10800:11000].concat(end)]);
  hand(K,'.hand.r',[[4950,330,820],[5550,322,grip],[5750,322,grip],[6600,ax+60,low],[6950,ax+60,low],[7600,bx+60,low],[7900,bx+60,low],[8450,310,820],[8850,310,820],[9400,322,S.y-12],[9550,322,S.y-12],[10350,322,S.y+52],[laptop?10800:11000].concat(endr)]);
  [['.chat.a',6650],['.chat.b',7650]].forEach(function(c){K(c[0]+' .clip','scale',[[c[1],'0'],[c[1]+320,'1',pop]])});
  K.write('.chat.a p',7100,8000);K.write('.chat.b p',8050,8850);
  // and carries the answers back
  K.in('.say.two',9400,300);
  K('.scene>.ans','translate',[[9250,at(0,-62)],[9550,at(0,-62)],[10350,at(0,0)]]);K.in('.scene>.ans',9250,200);
  // Claude checks both answers against the files: a bar reads down the lines, and only then the result shows
  K('.code','opacity',[[10500,0],[10700,1,'linear'],[13150,1],[13300,0,'linear']]);K.write('.fix',10700,11150);
  K('.scan','opacity',[[10750,0],[10850,1,'linear'],[12250,1],[12400,0,'linear']]);K('.scan','translate',[[10850,at(0,0)],[11150,at(0,0)],[11500,at(0,11)],[11750,at(0,11)],[12100,at(0,22)]]);
  K.in('.done',13250,200);
  K('.done em','scale',[[13950,'0'],[14300,'1',pop]]);K('.done .tick','scale',[[14350,'0'],[14700,'1',pop]]);
},true);
var p=[].slice.call(d.querySelectorAll('.pic'));
film(p[0],2600,function(K){K.write('.cmd',100,1100);K('.folder','translate',[[900,at(0,60)],[1500,at(0,0)]]);K.in('.folder',900);[0,1,2,3].forEach(function(i){K('.s'+i,'translate',[[1200+i*130,at(0,60)],[1600+i*130,at(0,0)]])});K('.prompt','translate',[[1700,at(0,60)],[2250,at(0,0)]]);K.in('.prompt',1700)});
film(p[1],2900,function(K){[1,2,3,4].forEach(function(i){var t=100+i*200,c='.chip:nth-child('+i+')';K(c,'translate',[[t,at(130,120)],[t+550,at(0,0)]]);K.in(c,t)});K.write('.box span',1400,2000);K('.hand','translate',[[1800,at(60,90)],[2350,at(0,-8)],[2550,at(0,4)],[2750,at(0,0)]]);K('.send','scale',[[2450,'1'],[2550,'.86'],[2700,'1']])});
film(p[2],2400,function(K){K('.ans.a','translate',[[100,at(-40,-60)],[900,at(0,0)]]);K('.ans.b','translate',[[100,at(40,-60)],[900,at(0,0)]]);K('.hand.l','translate',[[100,at(-40,-60)],[900,at(0,0)]]);K('.hand.r','translate',[[100,at(40,-60)],[900,at(0,0)]]);K.in('.ans',100);K.write('.cmd',1200,1900)});
film(d.querySelector('.found'),1900,function(K){K('.strip','translate',[[150,'0 0'],[700,'0 14px'],[1000,'0 0']]);K('mark','backgroundSize',[[600,'0 100%'],[1200,'100% 100%']]);K('.tick','scale',[[1200,'0'],[1550,'1','cubic-bezier(.3,1.7,.5,1)']])});
film(d.querySelector('.miss'),2300,function(K){K('.strip','translate',[[150,'0 0'],[600,'0 14px'],[800,'0 0']]);K('.struck','backgroundSize',[[900,'0 .16em'],[1400,'100% .16em']]);K('.cross','scale',[[1300,'0'],[1600,'1','cubic-bezier(.3,1.7,.5,1)']]);K('.real','textDecorationColor',[[1600,'rgba(31,118,116,0)'],[2000,'rgba(31,118,116,1)']])});
})();`;
