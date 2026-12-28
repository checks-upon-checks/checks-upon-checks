# Get a report on your web page: what to fix, and what to fix first.

usability-audit is a skill for Claude Code. Claude looks at one page, or a short flow, as a first-time visitor would,
and writes a report with up to three things to fix first. Each finding comes with a picture, a measurement or the exact
words from your page, and a one-line fix.

$29, one-time, plus sales tax where it applies.

[Buy usability-audit for $29](https://buy.stripe.com/3cI4gsb2v0Lx3nC64UdnW04)

Ask within 14 days for a refund, no questions. Stripe's payment page will show our company name, Skylark Creations LLC.

Needs Claude Code on your own computer, not a phone, Node.js 18 or newer, and Chrome, Edge or Chromium. Made for Windows
and Mac. We have run the whole skill on Windows only, and its script on both.

It is an inspection by an AI. No person tries your site.

From a report on Muddy Acre, a made-up dog boarding page

Usable, with things to fix.

**Fix these three first**

1. **Nothing on the first screen leads to booking.** It is what people come for, and they have to find it by scrolling.
2. **A newsletter box covers the first screen.** It hides part of what the farm offers just as the visitor starts to
   read.
3. **The drop-off hours are very pale.** Someone who misses them can arrive when the farm "cannot take a dog in".

We made this page up and put faults in it. A Claude agent that had not been told about them ran the skill and wrote this
report. The words are the report's own, shortened.

## What you get back

A folder on your computer with the report, the pictures it could take at both sizes, and what the script measured. The
report on Muddy Acre has six findings. Here are two of them.

### A newsletter box covers the first screen

**Label:** judgment, rule 22.

**Seen, on phone:** it covers everything between the second line of the opening sentences and "Prices".

**Fix:** take the box off arrival and put the newsletter offer in the page, below the booking form.

### The drop-off hours are too pale to read easily

**Label:** measured, rule 5.

**Seen:** contrast is 1.98:1, the line is 4.5:1, at both sizes.

**Fix:** give this paragraph the same dark colour as the other text on the page.

**Measured** means the script flagged it, and Claude looked and agreed. **Judgment** is Claude's reading of the pictures
and the words. Look at the picture and decide whether you agree. The report also lists what it did not check: here, the
form's error message and the screen after sending.

## What it is not

- **It is not a user test.** An AI looked at your pages. No person was asked to use them, and it does not show what your
  visitors do.
- **It is not an accessibility certificate** or a legal check. It covers some points from the WCAG 2.2 accessibility
  guidelines and leaves out most, among them keyboard and screen reader use.
- **The phone is imitated.** The pictures come from a desktop browser at phone size, not from a real iPhone or Android
  phone. Safari can show a page differently.
- **No flag is not a pass.** The script reads part of a page and can miss a fault. It can also flag something harmless.
- **It does not press anything.** Menus, messages and steps that open after a press are not seen. If you have pictures
  of your form's error message or last screen, you can give them to Claude.

## How it goes

These are the instructions the skill gives Claude. Claude can miss or misjudge something, so look at a finding before
you act on it.

1. **Say which page.** Type `/usability-audit` with the address, and what people come there to do.
2. **Open and measure.** A script opens the page in a browser on your computer, at desktop and phone size. It takes
   pictures and flags ten kinds of thing it can measure, such as loading time and contrast.
3. **First look.** Before it reads any measurement, Claude writes down what the first screen tells a visitor, and what
   it did not understand.
4. **Check thirty rules.** Claude looks at each flagged item it was given, and keeps or drops it. If a long list was cut
   short, the script's list says how many more there were. Then Claude judges the page against the other rules, from the
   pictures and the words.
5. **Report.** You get the verdict, what to fix first, every finding, and a result for each of the thirty rules, with
   what was not checked.

The thirty rules are our own tests, in plain words. Each links to public guidance it draws on, such as WCAG 2.2, the
GOV.UK Design System or Google's. None of those organisations wrote or approved this skill.

## Why not a free checker?

If measurements are all you need, start with Google's
[Lighthouse](https://developer.chrome.com/docs/lighthouse/overview), an open-source tool with audits for performance,
accessibility, SEO and more.

usability-audit has ten scripted checks and adds a reading of the page: does the first screen say what this is, can a
visitor find the main action, do the words make sense, and what to fix first.

## What is in the zip

The skill: its instructions, the thirty rules, the report format, a script with its own self-test, and a made-up pottery
school to practise on. Type `/usability-audit dry run` to try it there first. Your own site is not touched.

## How it was checked

OpenAI's Codex, a reviewer from another AI company, read the skill five times. Each time it found something and said not
to ship it yet. We fixed most of what it found and left some cases as they are; the README lists the main limits. It has
not read the last change, a few words about what the report must list.

The script passes its own self-test on Windows, Mac and Linux. On Windows, Claude agents ran the skill from start to
finish on two made-up sites. We have not yet done that on a Mac or on Linux.

## Questions

### Will it change my site?

Claude is told to change nothing: not your site and not your code. It is also told not to sign up, fill in, buy or send
anything. These are instructions to Claude, not a lock. Opening and scrolling a page still runs the page's own code,
which can do things such as count a visit. The script tries each web page twice, once at each size, and Claude may try
once more if that fails. If the page is a file on your computer, no site gets a visit for it, but anything the file
itself loads from the web is still fetched.

### Which pages can it look at?

One page, or a flow of up to five pages that each have their own address and open without signing in. A page that runs
on your own computer works too. It is not for phone apps or for pages behind a sign-in. Some sites turn away automatic
browsers, and those cannot be audited this way.

### What gets sent, and where?

What Claude reads goes to the AI service your Claude Code uses. That includes the pictures and the words on the pages.
On your computer, the pictures are saved as they are. The words are saved too, with long text cut off and any login in a
web address removed. Do not audit a page that shows something private.

### Will two audits say the same?

Not always. The findings Claude judges can differ, and so can the priorities and what to fix first.

### How is it different from design-pass?

design-pass, another of our skills, draws a new first screen and lets a person pick between the old and the new.
usability-audit inspects the page you have and draws nothing. Neither needs the other.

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

## Get usability-audit

$29, one-time, plus sales tax where it applies. Ask within 14 days for a refund, no questions.

[Buy usability-audit for $29](https://buy.stripe.com/3cI4gsb2v0Lx3nC64UdnW04)

Stripe's payment page will show our company name, Skylark Creations LLC.

---

Checks Upon Checks is made by [Skylark Creations LLC](https://skylarkcreations.com/).

Free skills: [checks-upon-checks on GitHub](https://github.com/checks-upon-checks/checks-upon-checks)

Questions: [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com)

[Terms of sale](https://checksuponchecks.com/terms.html) · [Privacy](https://checksuponchecks.com/privacy.html)
