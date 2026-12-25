# Get a second opinion. Get copy with its claims checked.

Add-ons ("skills") for Claude Code, Anthropic's coding tool. Three are $29 each: /consult, copywriting
and [design-pass](https://checksuponchecks.com/design-pass). Two are free.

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

## What you need

For the paid skills:

- Claude Code on your own computer: the Claude desktop app's Code tab in a Local session, or Claude Code in a terminal.
- Node.js 18 or newer.
- For /consult: one or more other AI chat apps you already use that accept file attachments.
- For /consult: a home folder whose path has no apostrophe.
- For copywriting: ideally, a chat app from another AI company to act as the reviewer. With only Claude, use a fresh
  Claude context; the review is labelled same-family if Claude wrote any of the wording under review.
- For copywriting: real customer words for the brief: support emails, interview notes, reviews. With fewer than 10
  excerpts or fewer than 5 different people, it writes plain descriptions of what the product visibly does.
- For design-pass: Chrome, Edge or Chromium, and a website that runs on your computer.

Each skill's own page has its full list.

## After you pay

1. Stripe sends you to a download page. Its button works for 15 minutes; bookmark the page, and while your order shows
   as paid, opening it again gives you a fresh button.
2. The download is a zip. Install it once, as its README shows.
3. Then start a new Claude Code session and type `/consult dry run`, `/copywriting dry run` or `/design-pass dry run`,
   whichever you bought, to try the made-up worked example that ships with it.

Refund within 14 days, no questions. To ask for one, email hello@skylarkcreations.com with your receipt.

## Questions

### What gets sent, and where?

With /consult, Claude reads the files and prompt in your Claude Code session before you send them, and the files you
attach and the prompt you paste into another company's chat app go to that company.

With copywriting, Claude reads your brief and copy in your Claude Code session. A prompt you paste into another
company's chat app carries the brief and the copy; the prompt and anything you attach go to that company.

With design-pass, Claude reads your code and the pictures of your screens in your Claude Code session, so they go to the
AI service that session uses.

What each free skill runs, sends and fetches is in its README.

### Who makes them?

Checks Upon Checks is made by Skylark Creations LLC (https://skylarkcreations.com/). Claude and Claude Code are
products of Anthropic; this site and its skills are independent of Anthropic.

Free skills: https://github.com/checks-upon-checks/checks-upon-checks

Questions: hello@skylarkcreations.com
