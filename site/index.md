# /consult: ask other AI models. Then check what they quote.

/consult is a skill for Claude Code. When a decision is hard, Claude packs your evidence and one prompt for other AI
models you already use. When their answers come back, it checks the quotes they cite against your files, tells you
which it could not check, and shows which claims your files support and which they contradict.

$29, one-time, plus sales tax where it applies. [Buy /consult for $29](https://buy.stripe.com/9B67sE1rVam75vK50QdnW01)

Needs Claude Code on your own computer, not a phone, and Node.js 18 or newer.

Refund within 14 days, no questions. A zip download. The script is tested on Apple silicon Macs, Windows and Linux.

## An example

From the worked example that ships with /consult. The example is made up, and one quote is planted on purpose. Type
`/consult dry run` after installing to try the worked example.

- Answer A cites "Orders in March: 12,400": FOUND in the file it cites (`01-march-report.md`, line 3).
- Answer B cites "12,400 new customers in March": MISS: those words are not in the file it cites
  (`01-march-report.md`).

## How a consult goes

1. **Ask.** Type `/consult` and the decision you are stuck on. Claude gathers one to six evidence files and writes one
   prompt.
2. **Paste.** You paste the same prompt into a new chat in each AI app you choose, attach the files, and download each
   answer to your Downloads folder.
3. **Check.** Claude checks the quotes the answers rely on against the files they cite, and shows you what each answer
   recommends, any quote it could not find or check, and where the answers differ.

## When to use it

When a decision is about to rest on one model's reading: a spend, keep or kill call, a design that failed review
twice, a number still flat after two fixes. If the code, the data or a search can answer it, it is not a consult.

Two models agreeing is weak evidence, because models can share a mistake. Where they differ is where /consult looks
first.

The check matches text, not meaning: a reworded quote is not found, and a found quote can still be used to claim
something the file does not say. Claude reads each claim beside its quote for that.

## What you get

A zip with the skill: its instructions, one script with its own self-test, and a made-up worked example.

Install once: unzip it, run the install command and the self-test, or paste the prompt from its README into Claude
Code.

## What you need

- Claude Code on your own computer: the Claude desktop app's Code tab in a Local session, or Claude Code in a terminal.
- Node.js 18 or newer.
- A home folder whose path has no apostrophe. /consult does not support home paths with an apostrophe, such as C:\Users\O'Brien.
- One or more other AI chat apps you already use that accept file attachments.

## How it was checked

The /consult 1.0.1 self-test passed 182 of 182 checks.

A reviewer from another AI company, OpenAI's Codex, reviewed the package in eight rounds before its first release, plus
a round on macOS. It reviewed the 1.0.1 update in five more rounds.

Before the first release, fresh Claude agents ran the original worked example and reported what in the instructions confused
them.

The install, self-test and dry-run commands pass automated tests on macOS (Apple silicon), Windows and Linux. In
Claude Code, the 1.0.1 dry run passed an automated test on an Apple silicon Mac, and the earlier worked example ran on
Windows.

## Questions

### What gets uploaded, and where?

The files you attach and the prompt you paste into each chat app go to the company that runs that app. You choose what
to attach.

The /consult script itself makes no network calls; Claude reads the files in your Claude Code session, as it reads any
file.

Before handing anything over, Claude reads the attachments and the prompt in full, and the script scans the prompt and
text attachments for known credential patterns and the names you list. The scan can miss sensitive material.

### Which AI apps does it work with?

Use a chat app that can read the evidence files you attach and whose replies you can download as Markdown or copy into
a plain-text file. Ideally at least one comes from a different company than the model whose work is in question. You
use the apps yourself; Claude never signs in to them.

### Which computers?

Claude Code on your own computer with Node.js 18 or newer. The script is tested on Apple silicon Macs, Windows and
Linux. In Claude Code, the 1.0.1 dry run passed an automated test on an Apple silicon Mac, and the earlier worked
example ran on Windows.

### Can I get a refund?

Refund within 14 days, no questions. To ask for one, email hello@skylarkcreations.com with your receipt.

### How do I get it after paying?

Stripe sends you to a download page. Its button works for 15 minutes; bookmark the page, and while your order shows as
paid, opening it again gives you a fresh button.

### Who makes it?

Checks Upon Checks is made by Skylark Creations LLC (https://skylarkcreations.com/). Claude and Claude Code are
products of Anthropic; this site and its skills are independent of Anthropic.

Also: copywriting, a skill for Claude Code. Write the words customers read. Then have a reviewer check the claims. $29,
one-time, plus sales tax where it applies: https://checksuponchecks.com/copywriting

Free skills: https://github.com/checks-upon-checks/checks-upon-checks

Questions: hello@skylarkcreations.com
