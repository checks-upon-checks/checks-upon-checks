# revive-agents

After an outage (your plan's usage limit ran out, tokens were exhausted, the connection dropped), Claude Code's
background helper agents can stay silent instead of picking up again. This skill flags the readable helper records
whose last-modified time is at or before the outage start you give. After one yes from you, Claude re-checks each listed helper, tries to
stop those still eligible, and, when the stop reply is accepted, asks each to resume from its own record, using the
same helper id.

## What you need

- **Claude Code** on your computer (Windows or Mac), used with background helper agents.
- **Node.js 18 or newer.** Check with `node --version` in a terminal. If it is missing, install the LTS version
  from nodejs.org.

## Install (once)

**From the Checks Upon Checks marketplace.** In Claude Code, type these two lines, one at a time:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install revive-agents@checks-upon-checks
```

Then start a new Claude Code session, type `/revive`, choose revive-agents from the list that appears, and add
`dry run` to try it. To check the install, ask Claude to run `node` on the installed skill's `scripts/liveness.mjs` with
`--self-test`; its last line should start `self-test: N of N passed`, with the two numbers the same (it may add
"K skipped" and why, for checks your computer cannot run).

**Or by hand,** from a copy of the public repository that contains the folder `plugins/revive-agents/skills/revive-agents`
(for example from `git clone https://github.com/checks-upon-checks/checks-upon-checks`; a downloaded ZIP must be
extracted first). Open a terminal in the folder that holds `plugins` and run these lines one at a time. If a
`revive-agents` folder is already in `.claude/skills`, move it somewhere else first.

**Mac (Terminal)**

```sh
mkdir -p "$HOME/.claude/skills"
cp -R plugins/revive-agents/skills/revive-agents "$HOME/.claude/skills/"
cd "$HOME/.claude/skills/revive-agents"
node scripts/liveness.mjs --self-test
```

**Windows (PowerShell)**

```powershell
New-Item -ItemType Directory -Force -Path "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse plugins\revive-agents\skills\revive-agents "$HOME\.claude\skills\"
cd "$HOME\.claude\skills\revive-agents"
node scripts/liveness.mjs --self-test
```

Then start a new Claude Code session so it sees the skill.

## Use it

After an outage, type `/revive`, choose revive-agents from the list that appears, in the Claude Code session that
started the helpers, and tell Claude roughly
when the outage began, if you know.

1. The check uses each helper record's size and last-modified time, never its contents. It marks a readable record
   UNCHANGED if it was last modified at or before the outage start. For a snapshot comparison, the script checks the
   supplied file's name, type, link count and size before opening it. The loader requires correctly formatted JSON
   that passes its validation checks and contains the current folder's canonical path.
2. The list holds only helpers this session started that have not finished (no "finished" notice has arrived for
   them). Claude leaves off unreadable entries, ids it does not recognise, and helpers it believes are running a long,
   quiet command (a build, say), telling you which. Helpers that your helpers started themselves are named to you
   when Claude knows their ids; the skill does not stop or restart them.
3. It shows you the list and asks once: restart these? One yes covers stopping and resuming every helper on the list,
   and nothing more.
4. For each helper, right before stopping it, Claude compares its record against a snapshot taken just before the
   list was built, and tries to stop the helper only if the result is UNCHANGED and no "finished" notice has arrived.
   Only after an accepted stop reply does it send the helper a message, to the same id, asking it to continue its
   task and first check where it left off; a stop reply saying the helper's work completed means it is finished and
   is not restarted. The resume message asks the helper to check which changes are on disk before continuing.
5. About a minute after each restart Claude records that helper's file details, and at least five minutes after that
   it checks the helper again and tells you whether it is finished, moving, still silent, or inconclusive (the check
   could not tell, for example because the details could not be saved), plus which helpers were not restarted and
   why. Nothing happens automatically after that: for each still-silent helper, Claude asks you
   separately whether to start a fresh helper on its unfinished work, and checks that helper once more before acting
   on your yes. The fresh helper gets the original helper's instructions; if Claude no longer has them, it asks you
   for them instead of offering a fresh helper.

If there was no outage and one helper just looks stuck, Claude records the size and last-modified time of the record
files, checks them again at least five minutes later, and if that helper's record has not changed and it meets the
same rules, asks you whether to restart that one helper. The exact steps are in `SKILL.md`.

## What the check reports

- **UNCHANGED:** the record's last-modified time is at or before the outage start (or its size and last-modified
  time match the snapshot).
- **CHANGED:** its last-modified time is after the outage start (or its size or time differs from the snapshot). That
  is a sign of activity, not proof the helper is working.
- **NEW** / **GONE:** NEW means a readable record with a printable id absent from the snapshot. GONE means a saved id
  is absent from the folder. A snapshot saves readable ids and printable UNREAD ids; an id the check does not print (anything
  other than 1 to 100 ASCII letters, digits, "-" or "_") is not saved.
- **UNREAD:** something the check could not judge (for example a folder or a link where a record file should be). It is
  never treated as fine, and Claude does not act on it.

## A worked example

Type `/revive`, choose revive-agents from the list, and add `dry run`. It uses six made-up helpers in `examples/sample-session/`, after a made-up outage that
began 30 minutes ago:

- `ex01` was modified 2 minutes ago and `ex06` 10 minutes ago: **CHANGED**, so they are left alone.
- `ex02` (42 minutes) and `ex03` (35 minutes): **UNCHANGED**, started by the session, no finished notice: they go on
  the list.
- `ex04` (90 minutes): **UNCHANGED**, but its finished notice arrived before the outage, so it stays off the list.
- `ex05`: **UNREAD** (a folder where a record file should be), so Claude names it and does not act on it.

Claude then says it would ask "Restart these 2 helpers in place?" and describes the re-check, stop and resume for
`ex02` and `ex03`. It does not stop or message anything in a dry run, because these helpers are made up.

## Limits

- Between Claude's last check of a helper and its stop there is a short window in which the helper can start moving
  again or finish; Claude re-checks immediately before each stop attempt, and sends the resume message only after an
  accepted stop reply, to keep that window small, not to close it.
- Helpers started by other helpers are not restarted; Claude names those whose ids it knows.
- The scan uses filenames and file metadata without opening helper records. For comparable records, the change test
  uses modification time for an outage and size plus modification time for a snapshot. The comparison reports each
  row's state, printable ID or placeholder, age when known, and reason when available. A helper that finished, or one running a long
  command quietly, can look UNCHANGED just like a stalled one; Claude relies on the "finished" notices for the first,
  and leaves off helpers it believes are running a long command.
- It relies on where Claude Code kept helper records on version 2.1.345. If a later version moves them, Claude may
  not find the records that belong to your session; it then asks you, and does not act until it can match them.
- The restart steps were checked against made-up records and against the replies of Claude Code's own tools on
  version 2.1.345, not during a real outage.

## If something goes wrong

- **"no Claude Code project folder" or "NO-SUBAGENTS":** tell Claude the folder the Claude Code session was opened
  in.
- **The self-test does not pass:** check `node --version` (18 or newer) and that the whole skill folder was copied.
