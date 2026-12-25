# grokbot-x-research

Ask a question, and Claude writes a prompt asking Grok to search X for what people have built or measured about it.
Claude then checks Grok's finds against the source pages it can open (the paper, the code, the write-up) and tells you
which finds those pages support and which stay unchecked.

## What you need

- **Claude Code** on your computer (Windows or Mac; tested on Windows only).
- **Node.js 18 or newer.** Check with `node --version` in a terminal. If it is missing, install the LTS version
  from nodejs.org.
- **Grok**, signed in: grok.com, the Grok app, or Grok inside X. You paste one prompt into it and paste its
  answer back; Claude never logs in to X or Grok for you.

## Install (once)

**From the Checks Upon Checks marketplace.** In Claude Code, type these two lines, one at a time:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install grokbot-x-research@checks-upon-checks
```

Then start a new Claude Code session, type `/grokbot`, choose grokbot-x-research from the list that appears, and add
`dry run` to try it (it needs internet access). To check the install, ask Claude to run `node` on the installed skill's
`scripts/grok-result.mjs` with `--self-test`; its last line should read `self-test: N of N passed`, with the two numbers
the same.

**Or by hand,** from a copy of the public repository that contains the folder
`plugins/grokbot-x-research/skills/grokbot-x-research` (for example from
`git clone https://github.com/checks-upon-checks/checks-upon-checks`; a downloaded ZIP must be extracted first). Open a
terminal in the folder that holds `plugins` and run these lines one at a time. If a `grokbot-x-research` folder is
already in `.claude/skills`, move it somewhere else first.

**Mac (Terminal)**

```sh
mkdir -p "$HOME/.claude/skills"
cp -R plugins/grokbot-x-research/skills/grokbot-x-research "$HOME/.claude/skills/"
cd "$HOME/.claude/skills/grokbot-x-research"
node scripts/grok-result.mjs --self-test
```

**Windows (PowerShell)**

```powershell
New-Item -ItemType Directory -Force -Path "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse plugins\grokbot-x-research\skills\grokbot-x-research "$HOME\.claude\skills\"
cd "$HOME\.claude\skills\grokbot-x-research"
node scripts/grok-result.mjs --self-test
```

Then start a new Claude Code session so it sees the skill.

The skill keeps its files in one folder, `grokbot-x-research` in your home folder. To keep them somewhere else, set the
environment variable `GROKBOT_HOME` to that folder's full path.

## Use it

1. **Start with your question.** In Claude Code, type `/grokbot`, choose grokbot-x-research from the list that appears,
   and add the question you want answered. One subject per run: if your question covers several, Claude suggests separate runs and offers the most
   important first.
2. Claude writes a prompt for Grok and gives you the path of a file, `PROMPT.txt`. Open it, copy all of it, and
   paste it into a **new** Grok chat.
3. When Grok answers, copy its whole answer and paste it back into Claude Code.
4. Claude reads Grok's answer, opens the source of each find that has one (slowly: at least a minute between two
   pages from the same site), and writes a `CHECK.md` in the run's folder.
5. Claude tells you in plain words: how many finds, which held up, which were corrected or cut and why, and what
   Grok got wrong. If you want, paste that last part back to Grok in the same chat.

The prompt goes to Grok, so it is written in general words. Keep names of clients, people, products or anything
private out of your question, or ask Claude to generalise it and show you the wording first.

## What "checked" means

- **Checked:** Claude opened the source itself and compared Grok's claim with it, word for word. A checked row is marked
  HOLDS when the source says it, CORRECTED when the source says something different or Grok left out something the
  source says (the source's version is kept), or CUT when the source opened and is withdrawn, says the opposite, or
  does not contain the claim.
- **"Grok's claim, unchecked":** Claude could not evaluate it: the find is only an X post, its page could not be
  opened, or the claim needs a page that was not read (in the example below, which library holds the paper's code).
  Treat it as a lead, not a fact, and say so if you pass it on.

## A worked example

You can try the checking half of the flow without Grok, using the made-up answer in `examples/sample-reply.md`. In Claude Code,
type `/grokbot`, choose grokbot-x-research from the list, and add `dry run`. It needs internet access, and it does not
touch your real lists of links.

The sample holds three finds. When we ran it, Claude opened the two real sources (the paper's arXiv page and the
code's GitHub page, one minute apart per site) and wrote this in `CHECK.md`, shortened here:

- **Find 1, the paper: CORRECTED.** Both sentences Grok copied are on the arXiv page word for word, including "Our
  model achieves 28.4 BLEU on the WMT 2014 English-to-German translation task". The X post said 29; the source says
  28.4, so 28.4 is kept. No withdrawal notice; latest version v7.
- **Find 2, the code library: CORRECTED.** Grok's sentence about the library is on its page, but Grok left out that
  the page says the library "is now deprecated" in favour of a successor, and its "file listing" named 2 of 14
  entries. Whether this library holds the paper's own code is not stated on the pages checked, so that link stays
  unchecked.
- **Find 3, an X post saying the model "trained in less than a day": UNCHECKED.** It is only an X post, so it stays
  "Grok's claim, unchecked". The paper's own page says "after training for 3.5 days on eight GPUs" for a different
  task.

Then Claude tells you, in plain words, how many finds held, what was corrected, and what Grok got wrong.

This works best for questions like "what have people built or measured about this problem?". It also works for a
plain factual question, but a link the source itself does not state stays unchecked.

## If something goes wrong

- **Claude says Grok's answer was REFUSED:** Grok's answer was not in the expected format. Claude gives you one
  sentence to paste into the same Grok chat; paste Grok's new answer back.
- **A site refused a page:** Claude stops using that site and lists the rows it could not check. It never retries.
- **The self-test does not pass:** check `node --version` (18 or newer) and that the whole folder was copied. A
  FAIL on "scratch folder" means your computer's temporary folder cannot be written; that needs fixing first.
