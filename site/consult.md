# Stuck on a big decision in Claude Code? Get a second opinion from another AI.

/consult is an add-on (a "skill") for Claude Code, Anthropic's coding tool. Use it when one model and one conversation
may not be enough. Claude puts one to six files in a folder and writes one prompt. You paste the prompt and attach the
files in any AI chat app that can read your files and lets you copy its reply, then bring the answers back, and Claude
compares them with your files.

$29, one-time, plus sales tax where it applies. [Buy /consult for $29](https://buy.stripe.com/9B67sE1rVam75vK50QdnW01)
Stripe's payment page will show our company name, Skylark Creations LLC.

Needs Claude Code on your own computer, not a phone, and Node.js 18 or newer.

Refund within 14 days, no questions. A zip download. The script is tested on Apple silicon Macs, Windows and Linux.

## An example

A made-up example.

1. In Claude Code: a small app has 840 people on its free plan and 22 who pay, and loses $112 a month. Claude Code has
   said "Keep it.", "Drop it." and "Keep it." again. The folder holds `01-monthly-costs.md`, `02-who-upgraded.md`,
   `03-free-plan-use.md` and `04-two-options.md`, and `PROMPT.txt` asks: "Drop the free plan, or keep it?"
2. You paste the prompt and attach the files. Another AI: "Keep it. 17 of your 22 paying customers started free."
   A third AI: "Drop it. It costs more than your customers pay you."
3. You bring the answers back, and Claude checks both against your files. They differ. In your file 02, line 4: "17 of 22
   started free".

## What you get back

A small shop asks: is this blog post ready to publish? Two answers come back, and they disagree. This is what Claude
wrote after checking both, shortened.

> **The files support Model A.** The March report lists 12,400 orders and 1,310 new customers.
>
> - **Model A says not ready:** it says 12,400 is orders. All 3 of its quotes were found.
> - **Model B says ready:** it says 12,400 is new customers. 1 of its 3 quotes was not found, and its verdict depends on
>   that one: it cites the report for words that appear only in the draft.
>
> **Neither answer pointed this out:** "almost three times February" is true of orders (2.8 times), but not new customers
> (2.3 times). Fixing only the headline would leave this wrong.
>
> **What the verdict rests on:** the report's labels being right. To test that, look up both March figures in the shop's
> dashboard. If they match the report, the draft needs correcting.

From a run of `/consult dry run` on December 26, 2026, with version 1.0.2. The skill's instructions did not tell Claude
which answer the files support. The example is made up, both answers included, and one quote is wrong on purpose.

## How a consult goes

1. **Pack.** Type `/consult` and the decision you are stuck on. Claude gathers one to six files, writes one prompt, and
   gives you the path to each: the folder and the prompt.
2. **Ask.** Start a new chat in each AI app you choose. Drag in the files, paste the same prompt, and save each
   answer to your Downloads folder.
3. **Bring it back.** Tell Claude the answers are in. It checks the quotes they cite, tells you which it could not
   check, and shows you what each answer recommends. With two or more answers, it also shows where they differ and what
   your files support.

## Why not just copy the files across yourself?

You can, and you still attach the files and paste the prompt yourself. /consult does these parts for you:

- Claude gathers the one to six files that matter and writes one prompt, the same for every AI you ask.
- Before you hand anything over, its script looks for known credential patterns in the prompt and in common text files.
  The scan can miss sensitive material.
- When the answers come back, Claude checks the quotes they cite against your files.
- With two or more answers, Claude shows you where they differ and what your files support.

### Why not a free one?

OpenAI's [Codex plugin](https://github.com/openai/codex-plugin-cc) and Trail of Bits'
[second-opinion](https://github.com/trailofbits/skills/tree/main/plugins/second-opinion) are free to install and review
your code changes from Claude Code, with no pasting. The Codex plugin can also question your design choices.
[PAL](https://github.com/BeehiveInnovations/pal-mcp-server) is free to install too, and can ask several models you have
set up for their opinions. Each needs its own setup first. If one of them fits, start there.

Use /consult to get outside opinions on a hard decision from chat apps, with the files you choose. Claude checks the
quotes each answer cites against your files, and flags any it can't check.

## The quote check

The other models can be wrong too, so Claude also checks the quotes they cite.

In the worked example that ships with /consult, both answers cite the March report. One of them quotes words that are not
in it.

- Answer A cites "Orders in March: 12,400": FOUND in the file it cites (`01-march-report.md`, line 3).
- Answer B cites "12,400 new customers in March": MISS: those words are not in the file it cites
  (`01-march-report.md`). What `01-march-report.md` says, on line 7: New customers in March: 1,310

From the worked example that ships with /consult. The example is made up, and one quote is planted on purpose. Type `/consult dry run` after installing to try the worked
example.

Want another round? With two or more answers, Claude can write a follow-up prompt for each chat, asking that model to
assess the other answers.

## When to use it

When a decision is about to rest on one model's reading: a spend, keep or kill call, a design that failed review
twice, a number still flat after two fixes. If the code, the data or a search can answer it, it is not a consult.

Two models agreeing is weak evidence, because models can share a mistake. Where they differ is where /consult looks
first.

The check matches text, not meaning: a reworded quote is not found, and a found quote can still be used to claim
something the file does not say. Claude reads each claim beside its quote for that.

## Get /consult

### What you get

A zip with the skill: its instructions, one script with its own self-test, and a made-up worked example.

Install once: unzip it, run the install command and the self-test, or paste the prompt from its README into Claude
Code.

## What you need

- Claude Code on your own computer: the Claude desktop app's Code tab in a Local session, or Claude Code in a terminal.
- Node.js 18 or newer.
- A home folder whose path has no apostrophe. /consult does not support home paths with an apostrophe, such as C:\Users\O'Brien.
- One or more other AI chat apps you already use that accept file attachments.

## How it was checked

The /consult 1.0.2 self-test passed 182 of 182 checks.

A reviewer from another AI company, OpenAI's Codex, reviewed the package in eight rounds before its first release, plus
a round on macOS. It reviewed the 1.0.1 update in five more rounds.

Before the first release, fresh Claude agents ran the original worked example and reported what in the instructions confused
them.

The install, self-test and dry-run commands pass automated tests on macOS (Apple silicon), Windows and Linux. In
Claude Code, the 1.0.1 dry run passed an automated test on an Apple silicon Mac, and the 1.0.2 dry run ran on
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
Linux. In Claude Code, the 1.0.1 dry run passed an automated test on an Apple silicon Mac, and the 1.0.2 dry run
ran on Windows.

### Can I get a refund?

Refund within 14 days, no questions. To ask for one, email hello@skylarkcreations.com with your receipt.

### How do I get it after paying?

Stripe sends you to a download page. Its button works for 15 minutes; bookmark the page, and while your order shows as
paid, opening it again gives you a fresh button.

### Who makes it?

Checks Upon Checks is made by Skylark Creations LLC (https://skylarkcreations.com/). Claude and Claude Code are
products of Anthropic; this site and its skills are independent of Anthropic.

Also: copywriting. Claude drafts your product copy, and a fresh Claude session or an outside AI chat you use checks its
claims against your evidence. A skill for Claude Code, $29,
one-time, plus sales tax where it applies. [See how copywriting works](https://checksuponchecks.com/copywriting)

Free skills: https://github.com/checks-upon-checks/checks-upon-checks

Questions: hello@skylarkcreations.com
