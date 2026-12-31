# Get a second opinion. Get copy with its claims checked.

Add-ons ("skills") for Claude Code, Anthropic's coding tool. Five are $29 each. Three are free.

**A made-up example**

Another AI cites ~~"12,400 new customers in March"~~

**MISS:** those words are not in the file it cites.

What 01-march-report.md says, on line 7: New customers in March: 1,310

From the worked example that ships with /consult. The example is made up, and one quote is planted on purpose.
[See how /consult works](https://checksuponchecks.com/consult)

The paid skills need Claude Code on your own computer, not a phone, and Node.js 18 or newer.

## Paid skills

### /consult

**Stuck on a big decision in Claude Code? Get a second opinion from another AI.**

Claude puts one to six files in a folder and writes one prompt. You paste the prompt and attach the files in any AI chat
app that can read your files and lets you copy its reply, then bring the answers back, and Claude compares them with
your files.

The other models can be wrong too, so Claude also checks the quotes they cite.

$29, one-time, plus sales tax where it applies. [Buy /consult for $29](https://buy.stripe.com/9B67sE1rVam75vK50QdnW01)

Refund within 14 days, no questions. Stripe's payment page will show our company name, Skylark Creations LLC.

[See how /consult works](https://checksuponchecks.com/consult) ([in Markdown](https://checksuponchecks.com/consult.md))

### copywriting

**Write the words customers read. Then have a reviewer check the claims.**

Claude drafts your product copy, and a fresh Claude session or an outside AI chat you use checks its claims against your
evidence.

$29, one-time, plus sales tax where it applies. [Buy copywriting for $29](https://buy.stripe.com/6oUdR22vZbqbcYcaladnW02)

Refund within 14 days, no questions. Stripe's payment page will show our company name, Skylark Creations LLC.

[See how copywriting works](https://checksuponchecks.com/copywriting)

### usability-audit

**Get a report on your web page: what to fix, and what to fix first.**

Claude looks at one page, or a short flow, as a first-time visitor would, and writes a report with up to three things
to fix first. Each finding comes with a picture, a measurement or the exact words from your page, and a one-line fix.

It opens and scrolls up to five pages that each have their own address. It does not press buttons or fill in forms. It
is an inspection by an AI: no person tries your site.

$29, one-time, plus sales tax where it applies. [Buy usability-audit for $29](https://buy.stripe.com/3cI4gsb2v0Lx3nC64UdnW04)

Refund within 14 days, no questions. Stripe's payment page will show our company name, Skylark Creations LLC.

[See how usability-audit works](https://checksuponchecks.com/usability-audit) ([in Markdown](https://checksuponchecks.com/usability-audit.md))

### research-check

**Stuck on a decision? Get a research prompt, then a check of what comes back.**

Claude writes one prompt, and you paste it into one or two research tools you use, such as ChatGPT or Claude's
Research. Bring their reports back. Claude checks the claims against the pages they cite, where it can save those
pages, and tells you what to do.

It checks what a source says, not whether the source is right.

$29, one-time, plus sales tax where it applies. [Buy research-check for $29](https://buy.stripe.com/28E5kweeHfGrcYc2SIdnW05)

Refund within 14 days, no questions. Stripe's payment page will show our company name, Skylark Creations LLC.

[See how research-check works](https://checksuponchecks.com/research-check) ([in Markdown](https://checksuponchecks.com/research-check.md))

### design-pass

**Claude draws a new first screen for your site. You pick it, or you don't.**

You pick between the new screen and the current one from shuffled, unlabelled pictures. After the pick, Claude tells you
which sentences on your page it found your own code contradicts.

It is for a website that runs on your computer, not for phone apps or for screens behind a sign-in.

$29, one-time, plus sales tax where it applies. [Buy design-pass for $29](https://buy.stripe.com/cNiaEQfiL2TF9M02SIdnW03)

Refund within 14 days, no questions. Stripe's payment page will show our company name, Skylark Creations LLC.

[See how design-pass works](https://checksuponchecks.com/design-pass) ([in Markdown](https://checksuponchecks.com/design-pass.md))

## Free skills

Each one's README on GitHub has its install commands for Claude Code.

### grokbot-x-research

**Ask a question, and Claude writes a prompt asking Grok to search X for what people have built or measured about it.**

Claude then checks Grok's finds against the source pages it can open (the paper, the code, the write-up) and tells you
which finds those pages support and which stay unchecked.

You need Node.js 18 or newer and internet access for the source checks. For a real run you also need Grok, where you
paste the prompt yourself.

Free, MIT License. [Get it on GitHub](https://github.com/checks-upon-checks/checks-upon-checks/tree/main/plugins/grokbot-x-research)

### revive-agents

**Did Claude Code's background helper agents stay silent after an outage? Ask Claude to try restarting them.**

An outage here means your plan's usage limit ran out, tokens were exhausted, or the connection dropped.

Try it first on six made-up helpers: its README shows how.

You need Node.js 18 or newer.

Free, MIT License. [Get it on GitHub](https://github.com/checks-upon-checks/checks-upon-checks/tree/main/plugins/revive-agents)

### daybreak-review

**Want a security review of your code? Claude writes the prompt for it, then checks the report you bring back.**

You run the prompt in OpenAI's Codex with Daybreak on. Claude then tries to trace each finding through your code,
marks what it could not settle, and says what to fix first.

Try it first on a made-up app and report: that needs neither Codex nor Daybreak access.

To run the review with Daybreak you need access that only OpenAI can give, and OpenAI does not guarantee approval. Two
services receive code from your project: the one your Claude Code uses and, through Codex, OpenAI's. Be sure you may
share it with both before you open the project in Claude Code. This is an independent skill, not made or endorsed by
OpenAI.

Free, MIT License. [Get it on GitHub](https://github.com/checks-upon-checks/checks-upon-checks/tree/main/plugins/daybreak-review)

## What you need

For the paid skills:

- Claude Code on your own computer: the Claude desktop app's Code tab in a Local session, or Claude Code in a
  terminal.
- Node.js 18 or newer.
- For /consult: one or more other AI chat apps you already use that accept file attachments.
- For /consult: a home folder whose path has no apostrophe.
- For copywriting: ideally, a chat app from another AI company to act as the reviewer. With only Claude, use a fresh
  Claude context; the review is labelled same-family if Claude wrote any of the wording under review.
- For copywriting: real customer words for the brief: support emails, interview notes, reviews. With fewer than 10
  excerpts or fewer than 5 different people, it writes plain descriptions of what the product visibly does.
- For design-pass: Chrome, Edge or Chromium, and a website that runs on your computer.
- For usability-audit: Chrome, Edge or Chromium, and a page that opens without signing in.
- For research-check: your own account with at least one AI tool that writes research reports from the web, unless
  you only bring reports you already have.

Each skill's own page has its full list.

## After you pay

1. Stripe sends you to a download page. Its button works for 15 minutes; bookmark the page, and while your order shows
   as paid, opening it again gives you a fresh button.
2. The download is a zip. Install it once, as its README shows.
3. Then start a new Claude Code session and type `/consult dry run`, `/copywriting dry run`, `/design-pass dry run`,
   `/usability-audit dry run` or `/research-check dry run`, whichever you bought, to try the made-up example that ships
   with it.

Refund within 14 days, no questions. To ask for one, email hello@skylarkcreations.com with your receipt.

## Questions

### What gets sent, and where?

With /consult, Claude reads the files and prompt in your Claude Code session before you send them, and the files you
attach and the prompt you paste into another company's chat app go to that company.

With copywriting, Claude reads your brief and copy in your Claude Code session. A prompt you paste into another
company's chat app carries the brief and the copy; the prompt and anything you attach go to that company.

With design-pass, Claude reads your code and the pictures of your screens in your Claude Code session, so they go to the
AI service that session uses.

With usability-audit, a script tries each web page you name twice, in a browser on your computer, and Claude may try
again if that fails, so those sites can get the visits. Claude reads the pictures and the words of those pages in your
Claude Code session, so they go to the AI service that session uses.

With research-check, the prompt you paste into another company's tool can hold facts about you, and it goes to that
company. A script on your computer then tries web addresses taken from the reports you bring back, so those sites can
get a visit. The AI service your Claude Code session uses receives the files, reports and source pages Claude reads,
including any page text you provide.

What each free skill runs, sends and fetches is in its README.

### Who makes them?

Checks Upon Checks is made by Skylark Creations LLC (https://skylarkcreations.com/). Claude and Claude Code are
products of Anthropic; this site and its skills are independent of Anthropic.

Free skills: https://github.com/checks-upon-checks/checks-upon-checks

Questions: hello@skylarkcreations.com
