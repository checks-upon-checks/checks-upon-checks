# grokbot-x-research

Ask a question, and Claude writes a prompt asking Grok to search X for what people have built or measured about it.
Claude then checks Grok's finds against the source pages it can open (the paper, the code, the write-up) and tells you
which finds those pages support and which stay unchecked.

## What you need

- **Claude Code** on your computer (Windows or Mac).
- **Node.js 18 or newer.** Check with `node --version` in a terminal. If it is missing, install the LTS version
  from nodejs.org.
- **Grok**, signed in: grok.com, the Grok app, or Grok inside X. You paste one prompt into it and paste its
  answer back; Claude never logs in to X or Grok for you.

## Install (once)

**Easiest: let Claude do it.** Save `grokbot-x-research.zip` in your Downloads folder. Open the Claude desktop app, go
to the **Code** tab, open any folder, and paste this:

> First run `node --version`. If Node.js is missing or older than 18, stop and tell me to install the LTS version
> from nodejs.org, then I'll ask you again. Otherwise, please install the Claude Code skill in my Downloads folder,
> grokbot-x-research.zip. Unzip it so the folder ends up
> at .claude/skills/grokbot-x-research in my home folder (create .claude/skills if it is missing; do not overwrite an
> existing copy without asking me). Then run `node` on its scripts/grok-result.mjs with `--self-test` and tell me the
> last line it prints.

Claude will ask permission before running commands; say yes. The last line should end `self-test: 70 of 70 passed`.
Then start a new Code session and type `/grokbot-x-research dry run` to try it.

**Or by hand:**

Put the `grokbot-x-research` folder you were given in your Downloads folder (unzip it first if it came as a zip).
Then open Terminal (Mac) or PowerShell (Windows) and run these lines one at a time. If your Downloads folder is
somewhere else, use its full path in the `cd` line.

**Mac**

```sh
cd ~/Downloads
mkdir -p ~/.claude/skills
cp -R grokbot-x-research ~/.claude/skills/
node ~/.claude/skills/grokbot-x-research/scripts/grok-result.mjs --self-test
```

**Windows (PowerShell)**

```powershell
cd "$HOME\Downloads"
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse grokbot-x-research "$HOME\.claude\skills\"
node "$HOME\.claude\skills\grokbot-x-research\scripts\grok-result.mjs" --self-test
```

The last line should end `self-test: 70 of 70 passed`. Then start Claude Code (type `claude` in a terminal) so it sees the skill; if it was already open, close it and
open it again.

The skill keeps its files in one folder, `grokbot-x-research` in your home folder: the prompts, Grok's replies,
the saved source pages, and a list of links already reported, which the next prompt asks Grok to leave out. To keep them somewhere
else, set the environment variable `GROKBOT_HOME` to that folder's full path.

## Use it

1. **Start with your question.** In Claude Code, type `/grokbot-x-research` followed by the question you want
   answered. One subject per run: if your question covers several, Claude suggests separate runs and offers the most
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
type `/grokbot-x-research dry run`. It needs internet access, and it does not touch your real lists of links.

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
