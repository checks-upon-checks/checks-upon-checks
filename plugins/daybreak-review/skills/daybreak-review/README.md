# daybreak-review

Claude reads your code and writes a security review prompt built from its real entry points: sign-in, money, access,
uploads, scheduled jobs. You run the prompt in OpenAI's Codex with Daybreak on and paste the report back; Claude then
tries to trace each finding through your code, marks what it could not settle, and says what to fix first.

**To run the review with Daybreak you need access that only OpenAI can give.** This skill does not grant it, and OpenAI does not guarantee
approval. This is an independent skill, not made or endorsed by OpenAI.

## What you need

- **Claude Code** on your computer (Windows or Mac; tried on Windows only).
- **OpenAI's Codex command-line tool**, signed in. Its Daybreak switch needs version 0.163.0 or later.
- **Daybreak access from OpenAI.** On 2026-12-28 OpenAI's help page said that a person needs an eligible paid plan,
  Advanced Account Security and at least one compatible physical FIDO2 security key, and may be asked to verify their
  identity. People under 18 are not approved, and it is not offered in every region. Individuals start at
  chatgpt.com/cyber; for an organization, the workspace or API organization owner applies. Read the current rules
  before you buy anything:
  [access](https://help.openai.com/en/articles/20001259-daybreak-trusted-access-troubleshooting) and
  [using it in Codex](https://help.openai.com/en/articles/20001607-using-daybreak-in-codex-cli).
- **The right to have the code reviewed.** You own it, or its owner has authorized you. Claude asks before it
  prepares a review, and is told to stop if not.

**No Daybreak access?** The prompt is ordinary text, so you can paste it into an ordinary Codex session. Whether that
session answers all of it, part of it or none is up to that tool; we make no promise. The dry run below needs neither
Codex nor Daybreak.

## Install (once)

**From the Checks Upon Checks marketplace.** In Claude Code, type these two lines, one at a time:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install daybreak-review@checks-upon-checks
```

Then start a new Claude Code session in an empty folder, because Claude Code can load some files of the folder it starts in. Type
`/daybreak-review:daybreak-review dry run` to try it.

**Or by hand,** from a copy of the public repository that contains the folder `plugins/daybreak-review/skills/daybreak-review` (for
example from `git clone https://github.com/checks-upon-checks/checks-upon-checks`; a downloaded ZIP must be extracted
first). Open a terminal in the folder that holds `plugins` and run these lines one at a time. If a `daybreak-review` folder is
already in `.claude/skills`, move it somewhere else first.

**Mac (Terminal)**

```sh
mkdir -p "$HOME/.claude/skills"
cp -R plugins/daybreak-review/skills/daybreak-review "$HOME/.claude/skills/"
```

**Windows (PowerShell)**

```powershell
New-Item -ItemType Directory -Force -Path "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse plugins\daybreak-review\skills\daybreak-review "$HOME\.claude\skills\"
```

Then start a new Claude Code session, in an empty folder for the same reason, and type `/daybreak-review dry run` to try it.

## Use it

What you type in Claude Code depends on how you installed it: `/daybreak-review:daybreak-review` for the marketplace plugin, `/daybreak-review`
for the copy made by hand. In **Codex**, `/daybreak` is something else: OpenAI's own switch that turns Daybreak on or off.

1. **First be sure you may send the code to both services named in step 2.** Claude Code can load some project files by itself, such as
   `CLAUDE.md` and the files it imports, before this skill can ask you anything. Then open your project in Claude Code and type the
   command for your install.
2. Claude asks whether you own the code or are authorized to have it reviewed, and whether you are allowed to send it to two
   services: the one your Claude Code uses, and OpenAI's. **Both receive code from your project**, so check with your client or
   employer first if they have a say. The same goes for the whole report, before you paste it.
3. Claude reads the code and gives you the path of a file, `PROMPT.md`.
4. In a terminal, go to your project folder and start Codex with `codex --sandbox read-only`. Type `/daybreak`, check
   that Codex says Daybreak is on, and paste the whole prompt. If Codex asks to change a file or use the network, say
   no.
5. Type the first check command Claude gave you into Claude Code, with Codex's report under it. This can be a later session. If the
   report is too long to paste, save it at the exact path Claude gave you and type the second check command instead. Do not use that folder if it has come under Git since. Claude asks its questions
   again, and whether the code is still exactly what Codex read.
6. Claude tries to trace each finding through your code, writes `CHECK.md`, and tells you what it confirmed, what it could
   not settle, what to fix first and which findings the code contradicts. If your code may have changed since
   Codex read it, Claude is told to leave those unsettled. It is told to change no code unless you ask.

The prompt tells Codex to read only: no edits, no requests to live systems, no secret values printed.

## What the marks mean

- **CONFIRMED:** Claude followed the path in the code and it does what the finding says. "Switched off" names a
  setting that the files Claude read say is off; your live setting may differ.
- **REFUTED:** the code contradicts the finding. Claude is told not to use this mark if the code may have changed since Codex
  read it.
- **DELIBERATE:** the code does it, and your project's documents or you say it is on purpose. Make sure that someone who may
  accept that risk has done so.
- **PLAUSIBLE:** Claude could not settle it from the project folder, and says what would.

## A worked example

Type `/daybreak-review:daybreak-review dry run` (plugin) or `/daybreak-review dry run` (copy made by hand). Claude writes a prompt for
Toolshelf, a small made-up tool-lending app, then checks a made-up report about it and marks each finding. The app and the
report are in `examples/`. Nothing is sent to Codex.

## Where your files go

Prompts, reports and checks go in a `daybreak-review` folder in your home folder unless you name another place, because together
they are a map of your project's weak points. Each prompt and each check gets a new folder there; the dry run uses one for both. Claude is told to ask you for another
place if that folder is inside your project or if Git says it is under Git, and to ask you if Git gives no clear answer. That is a
check Claude makes, not a guarantee. A backup or sync program that covers the folder may copy these files too. Delete them when you no
longer need them.

## Limits

- The marks come from Claude reading the code. Reading can miss a fault, and can be wrong about one.
- Neither the review nor the check shows that your project is secure. The check looks at what the report says, not for
  faults it missed.
- The evidence is meant to come from your project folder. Settings kept elsewhere (hosting, database, payment company) are
  not checked.
- It is for defence. It is told not to write exploit code or test live systems.

## If something goes wrong

- **Codex refuses, or says you do not have access:** use OpenAI's
  [troubleshooting page](https://help.openai.com/en/articles/20001259-daybreak-trusted-access-troubleshooting). This
  skill cannot change what OpenAI allows, and OpenAI says some requests may be refused even with Daybreak on.
- **Claude Code does not know the command:** start a new session, and check that you typed the one for your install (see
  "Use it").
- **Claude says your home folder is under Git:** name a folder that is not, and that you do not share.
