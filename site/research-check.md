# Stuck on a decision? Get a research prompt, then a check of what comes back.

research-check is a skill for Claude Code. Claude writes one prompt, and you paste it into one or two research tools you
use, such as ChatGPT or Claude's Research. Bring their reports back. Claude checks the claims against the pages they
cite, where it can save those pages, and tells you what to do.

$29, one-time, plus sales tax where it applies.

[Buy research-check for $29](https://buy.stripe.com/28E5kweeHfGrcYc2SIdnW05)

Ask within 14 days for a refund, no questions. Stripe's payment page will show our company name, Skylark Creations LLC.

Needs Claude Code on your own computer, not a phone, Node.js 18 or newer, and your own account with at least one AI tool
that writes research reports from the web, unless you only bring reports you already have. We have run the whole skill
on Windows only.

From a run for Low Barn Veg, a made-up vegetable box farm. Customers keep cancelling. Should it let them pause a box
online, or swap items?

Build the online pause, not swaps, if you can accept a small drop in boxes sold.

**Three of the claims, checked**

- **Not supported:** swaps cut cancellations from 6 to 4 in 100 a month. The page counts complaints, not cancellations.
  It says the number who leave stayed about the same.
- **Supported:** after a farm added a pause, customers leaving each month fell from 6.1 to 3.9 in 100. One farm's own
  figures.
- **Not checked:** seven in ten who pause are back within a month. There was no copy of the page to read.

The farm, the two reports and the pages they cite are made up. We wrote them, with a mistake in them; no research tool
was used. A Claude agent that had not been told about the mistake ran the skill. It read the pages as files, not from
the web. The words are its own, shortened.

## What you get back

Here is more of the same run.

### First, a prompt to paste

About a page and a half, written for your decision. This one begins:

I'm asking for a research report for the owner of Low Barn Veg, a small farm that delivers weekly vegetable boxes to
households. The owner will use it to choose which one of two features to build on the farm's website: letting customers
pause their box online whenever they like, or letting customers swap items they do not want.

### Then, what the reports claim, checked

The two reports disagreed. Between them they made six claims: three were supported, one was not, and two could not be
checked.

- **Supported** means Claude read a copy of the page, and in its reading the page says this.
- **Not supported** means it read a copy, and in its reading the page does not say this, says something weaker, or gives
  a reason to doubt it.
- **Not checked** means everything else, such as no page or no source. Treat it as unknown.

### Then, what to do

For the farm: build the online pause, if it can accept a small drop in boxes sold. The one farm with figures lost fewer
customers after adding a pause, but sold 2 percent fewer boxes a week. The result says that this evidence is thin, one
farm and one survey. It also suggests which numbers would mean undoing the choice.

With no research, the farm would have built swaps.

## What it does not do

- **It does not do the research.** You need an outside tool that does, on your own account. Claude does not sign in to
  it for you.
- **It does not tell you a page is right.** A quote can be on the page and still be wrong. This checks what a source
  says, not whether it is true.
- **It cannot check a page it cannot get.** If the page cannot be saved, and you cannot give Claude its text, the claim
  stays "not checked".
- **It can misread a page.** "Supported" is Claude's reading. Read the pages yourself before a costly decision.
- **It does not search for what the reports missed.** It reads only the pages they cite and any you give it. Two reports
  that agree may have read the same page.

## How it goes

These are the instructions the skill gives Claude.

1. **Say what you are stuck on.** Type `/research-check` and the decision. Claude asks what it still needs to know, and
   shows you in one sentence what the research is for.
2. **Paste the prompt.** Claude writes it and lists the facts about you that are in it. You paste it, unchanged, into
   one or two research tools.
3. **Bring the reports back.** Save each report in the folder Claude names. You can do this in a later session.
4. **Claude checks the claims.** It lines up what the reports claim and tries to save the pages they cite. Then it reads
   the pages it could save, and marks each claim.
5. **Read what to do.** You get the advice, what it rests on, what is still unsupported, and whether it changes what you
   would have done.

## What is in the zip

The skill: its instructions, a guide for writing the prompt, steps for the research tools, a script with its own
self-test, and a made-up pottery studio to practise on. Type `/research-check dry run` to try it there first. The dry
run needs no other tool.

## How it was checked

OpenAI's Codex, a reviewer from another AI company, read the skill five times; the last two times it read only what had
changed. It said to ship it once, on the fourth reading. The fifth, after more changes, found one serious fault and five
small ones. We took the serious one out and fixed the small ones. Codex has since checked the change to the skill's
name, but not those last fixes.

The script passes its own self-test on Windows, Mac and Linux. On Windows, Claude agents ran the skill on its made-up
example, on the farm above, and on two real research reports. We have not yet done that on a Mac or on Linux.

## Questions

### Which research tools can I use?

Any AI tool that can write a research report from the web, on your own account. The skill has steps for ChatGPT and for
Claude's Research, which comes with Claude's paid plans. We read those steps in the two companies' help pages on 28
December 2026, and menus change. One tool is enough. With two, Claude can compare the reports.

### Can I bring reports I already have?

Yes, even if the decision is made and you only want them checked. Each claim needs the full web address of its source. A
report copied from a chat can lose its addresses, and then the claim cannot be checked. Claude looks for this and gives
you a sentence to send to the tool that wrote it.

### What if a page cannot be downloaded?

Its claim stays "not checked". For the claims that matter most, Claude may ask you to open the page yourself and give it
the text. It is told not to sign in, pay, or get round a page that refuses it. With more than 20 addresses, it asks
whether to stop at 20.

### What gets sent, and where?

The prompt goes to the companies whose tools you paste it into. Claude lists the facts about you that are in it, so read
them first. What Claude reads, your files and the reports and pages too, goes to the AI service your Claude Code uses.
The skill's script tries web addresses taken from the reports, so those sites can get a visit from your computer. The
run's files stay in a folder on your computer.

### How is it different from /consult?

/consult is for evidence you already have: you ask other AI models what they make of it. research-check is for evidence
you do not have yet, or for research reports you want checked. Neither needs the other.

### Can I get a refund?

Ask within 14 days for a refund, no questions. Email [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com)
with your receipt.

### How do I get it after paying?

Stripe sends you to a download page. Its button works for 15 minutes; bookmark the page, and opening it again gives you
a fresh button once the service confirms your order is paid. Keep that page's address private: anyone who has it can use
it to download.

### Who makes it?

Checks Upon Checks is made by Skylark Creations LLC. Claude and Claude Code are products of Anthropic; this site and its
skills are independent of Anthropic.

## Get research-check

$29, one-time, plus sales tax where it applies. Ask within 14 days for a refund, no questions.

[Buy research-check for $29](https://buy.stripe.com/28E5kweeHfGrcYc2SIdnW05)

Stripe's payment page will show our company name, Skylark Creations LLC.

---

Checks Upon Checks is made by [Skylark Creations LLC](https://skylarkcreations.com/).

Free skills: [checks-upon-checks on GitHub](https://github.com/checks-upon-checks/checks-upon-checks)

Questions: [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com)

[Terms of sale](https://checksuponchecks.com/terms.html) · [Privacy](https://checksuponchecks.com/privacy.html)
