# Claude draws a new first screen for your site. You pick it, or you don't.

design-pass is a skill for Claude Code, for a website that runs on your computer. You pick between the new screen and
the current one from shuffled, unlabelled pictures. After the pick, Claude tells you which sentences on your page it
found your own code contradicts.

$29, one-time, plus sales tax where it applies.

[Buy design-pass for $29](https://buy.stripe.com/cNiaEQfiL2TF9M02SIdnW03)

Stripe's payment page will show our company name, Skylark Creations LLC.

Needs Claude Code on your own computer, not a phone, Node.js 18 or newer, and Chrome, Edge or Chromium.

Refund within 14 days, no questions. A zip download. The script's self-test passes on macOS, Windows and Linux.

**Before: no price or Buy button on this screen**

**After: the price and the Buy button are here**

Our own /consult page, December 11, 2026, redesigned with the earlier version of design-pass that we built for
ourselves. The redesign put the price and the Buy button in the first screen. Our owner picked it from unlabelled
pictures, then asked us to put the old headline and paragraph back, as you see here.

## What you get back

This is what we got back for that page.

**A pick.** The redesign. We put it live the same day. Asked whether the picked screen says what the product is, our
owner answered "not sure", so a pick is not proof that a page is clear.

**A list of what the page got wrong.** Claude went through 45 headings, sentences and labels on it and checked them
against our files and records. It found three wrong:

- ~~On sale soon~~

    A working checkout already existed.
- ~~Free skills on GitHub~~

    The link led to a page visitors could not open yet.
- ~~Install it from the Checks Upon Checks repository.~~

    The same closed page.

That was our earlier version. The one on sale covers one website and has a new script, and so far we have run it only on
made-up sites. We did not measure whether the new page sells more.

## How it goes

These are the instructions the skill gives Claude. Claude can miss or misjudge a sentence, so check one before you
change it.

1. **Read.** Type `/design-pass` in your project. Claude reads the code and writes down what the product does, and which
   sentences on the page the code contradicts.
2. **Draw.** Claude drafts two or three first screens as plain web pages in a folder of their own, and finishes one. It
   can do one more screen if you want it.
3. **Photograph.** A script takes pictures of the current screen and the new one the same way: one wide, one the size of
   a phone.
4. **Pick.** You, or someone you choose, open one page of shuffled, unlabelled pictures, pick a version or neither,
   download the answer and tell Claude where it is.
5. **Build.** Claude tells you what was picked, and which sentences on the current page your code contradicts. If it was
   the redesign, Claude builds it into your project after you say yes.

## Why not a free design skill?

There are good ones. The free [Impeccable](https://github.com/pbakaus/impeccable) skill gives your coding agent commands
to build and improve pages, a scored design review and a checker with 63 rules. If you want to steer the design
yourself, start there.

design-pass is for one decision: keep your first screen, or replace it. The skill has Claude draft a new one and check
the words on the current one against your code. A script then shuffles the two for a person to pick.

## What it does not promise

One person's pick is taste. It does not show that visitors will stay, sign up or buy.

The redesign you pick from is a drawing. Building it into your project can need small changes.

The pictures show one screenful at two sizes. It is not for phone apps, or for screens behind a sign-in.

## Limits to know first

- If a web server or a shared folder on your computer covers the folder Claude draws in, other people may be able to
  open the drawing before you pick.
- A web address that jumps part-way down a page can give a picture that does not start at the top. Claude is told to use
  addresses that open at the top, and to check the pictures.
- A damaged picture file can pass the script's check. Claude is told to look at every picture.
- If the pictures or the self-test run out of time, a temporary folder can be left behind. The script prints its name.
- If the install is stopped part-way, it can leave a leftover folder. The README says which one to delete before you
  install again.

## What you get

A zip with the skill: its instructions, one script with its own self-test, and a made-up example, Tide Table, with both
versions already drawn. Type `/design-pass dry run` to try the pick on it first.

## How it was checked

OpenAI's Codex, a reviewer from another AI company, reviewed the package in three rounds and then checked an earlier set
of fixes. Where it still disputed a sentence, we removed it, narrowed it or named the limit. It has not reviewed the
final wording of the whole skill.

A fresh Claude agent ran an earlier build, 51b7deb, on a made-up site on Windows, from the first step to building the
picked design into the project. Some wording and parts of the script changed after that. No full run has been done on a
Mac yet; the script's self-test passes there.

## Questions

### Will it change my site?

Claude is told not to change your project or publish the redesign before the pick. If you pick the redesign, it is told
to build it only after you say yes, and to ask again before it commits, pushes or deploys. These are instructions to
Claude, not a lock. Starting your site can also change its stored data; Claude is told to ask you first if it would.

### Won't I recognise my own site?

Probably. The page shuffles the versions and removes the labels, but it cannot make you forget. For a cleaner answer,
let someone who has never seen the site pick. If you are the one picking, don't read along while Claude works: the
session shows the new design.

### What gets sent, and where?

The skill has Claude read your code and look at the pictures. What Claude reads goes to the AI service your Claude Code
uses. While the pictures are taken, your page may still call services it normally calls, such as analytics.

### Can I get a refund?

Refund within 14 days, no questions. Email [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com) with your
receipt.

### How do I get it after paying?

Stripe sends you to a download page. Its button works for 15 minutes; bookmark the page, and opening it again gives you
a fresh button once the service confirms your order is paid. Keep that page's address private: anyone who has it can use
it to download.

### Who makes it?

Checks Upon Checks is made by Skylark Creations LLC. Claude and Claude Code are products of Anthropic; this site and its
skills are independent of Anthropic.

## Get design-pass

$29, one-time, plus sales tax where it applies. Refund within 14 days, no questions.

[Buy design-pass for $29](https://buy.stripe.com/cNiaEQfiL2TF9M02SIdnW03)

Stripe's payment page will show our company name, Skylark Creations LLC.

---

Checks Upon Checks is made by [Skylark Creations LLC](https://skylarkcreations.com/).

Free skills: [checks-upon-checks on GitHub](https://github.com/checks-upon-checks/checks-upon-checks)

Questions: [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com)

[Terms of sale](https://checksuponchecks.com/terms.html) · [Privacy](https://checksuponchecks.com/privacy.html)
