---
name: revive-agents
description: After an outage (a usage limit or subscription that ran out, tokens exhausted, a dropped connection), get the background helper agents this session started that went silent going again, in place. Use when the user types /revive-agents, says spawned agents are stuck, stalled or stopped after an outage, or a background agent's transcript has stopped changing with no finished notice. The method - list this session's own helpers whose transcript file has not been modified since the outage, get one yes, re-check each one right before stopping it, stop it, then message the same agent id to resume it from its transcript; check each one separately afterwards, and replace one only with its own yes. Helpers started by other helpers are only named to the user.
---

# revive-agents: get silent helpers going again after an outage

`<skill>` below means the folder this SKILL.md is in. The script needs Node.js 18 or newer. Pass every path to it as
one literal argument, quoted by your shell's rules (`node "<skill>/scripts/liveness.mjs" ...` in most shells). When
one command's output gives a path for the next, run it with `--json` and take the path from the JSON field (`dir`,
`file`) as a JSON reader decodes it (so `\\` becomes `\`): the text output replaces unusual characters in paths with
`?`.

**The Claude Code behaviour this relies on was observed on Claude Code 2.1.345; it is not a documented contract.**
Where a tool replies differently from what is written here, believe the reply, tell the user the exact words, and do
not force the step.

## What the check does, and what it does not

`scripts/liveness.mjs` looks at each helper's transcript file (`agent-<id>.jsonl`, in any letter case) by its **size
and modification time only**. Its folder scans never open a transcript, so they cannot show or be misled by what is
in one, and they cannot tell why a helper is silent. Links (including a file with more than one name, a hard link), folders, pipes and anything else that is not a plain
file with one name are reported UNREAD and never opened. Besides its own example files, the only file it reads is a snapshot passed to
`compare --snapshot`, and only if that is a plain file with one name, not named like a transcript. The loader requires
correctly formatted JSON that passes its validation checks and contains the current folder's canonical path; it
cannot prove the snapshot step wrote it. Its states:

- **UNCHANGED**: the file's modification time is at or before the time you gave (or its size and modification time
  both match the snapshot).
- **CHANGED**: the modification time is after that time (or the size or time differs from the snapshot). A sign of
  activity, not proof the helper is working.
- **NEW**: a readable file with a printable id that is not in the snapshot. **GONE**: an id saved in the snapshot (as
  readable or as UNREAD) that is not in the folder now. A snapshot saves readable ids and printable UNREAD ids;
  <unprintable-N> rows belong to the current scan only.
- **UNREAD**: it could not be judged (not a plain file, a link, an id with characters it does not print, two files
  with the same id in different letter case, a file that vanished while read, an entry still present that was UNREAD
  when the snapshot was taken, or with `--id`, a helper that is neither in the folder nor in the snapshot). Never
  treated as fine, never acted on.

`compare --id <id>` shows one helper's row only (`--id=<id>` for an id that starts with `--`). Exit codes: 0 nothing
UNCHANGED and nothing UNREAD; 1 at least one UNCHANGED; 2 usage error; 3 something could not be read (3 outranks 1);
4 no helper transcripts where it looked (for a compare with a snapshot and no `--id`: none now and none saved in the
snapshot). `snapshot` reports three counts: helpers saved, UNREAD ids saved as UNREAD, and unprintable ids not saved
(an id is printable if it is 1 to 100 ASCII letters, digits, `-` or `_`). It exits 3 with `"ok": true` when some entry is
UNREAD: the snapshot was still saved. Whether a snapshot exists is decided by `"ok"`, not by the exit code.

Where the files are (observed on 2.1.345): `<config>/projects/<project>/<session-id>/subagents/agent-<id>.jsonl`,
where `<config>` is the folder in the `CLAUDE_CONFIG_DIR` environment variable if set, else `.claude` in the home
folder, and `<project>` is the project folder's full path with every character other than letters and digits replaced
by `-` (so two different folders can map to the same name). The id in the file name was the agent id returned when
the helper was spawned. The output file named at spawn time is not a liveness signal: on 2.1.345 it was empty both
while the helper ran and after it finished.

## Which helpers this skill restarts

Only helpers **you** spawned in this session (their ids are in your own spawn results). Helpers that one of your
helpers started (helpers of helpers) live in the same folder, but this skill does **not** stop or resume them: name
them to the user with their ids, if you know them (for example from your helpers' reports), and say plainly that the
skill does not handle them. If you are yourself a subagent running this skill, it covers only helpers you spawned; you
cannot stop them (step 4), so report their ids to whoever started you and stop there.

## A finished helper always stays finished

A finished helper is never resumed or replaced. A helper counts as finished if its finished notice (completion
notification) arrived, or if a TaskStop reply says its work completed. Check for this at every step below.

## Waiting

Several steps wait. Use whatever your setup offers for waiting without blocking (a background timer command, a
scheduled check); do not sleep in the foreground. If you have no way to wait, tell the user what you will compare (the
snapshot file or the time) and ask them to say "continue" when the wait is over.

## Step 1. Find this session's helper folder

```
node "<skill>/scripts/liveness.mjs" sessions --json
```

Run it from the folder the session was opened in (or add `--cwd "<that folder>"`). It lists the project's session
folders that hold helper transcripts, newest first, each with its `dir` and its helper `ids`. **Use the one folder
whose ids include helpers you spawned.** If no folder, or more than one, holds your ids, do not act: tell the user what
you found and ask which session to use. If `complete` is false (exit 3), some session folders could not be read: you
may still use a listed folder that holds your ids, and tell the user the list was incomplete. If it reports no
project folder (exit 3) or NO-SUBAGENTS (exit 4) although you did spawn helpers, ask the user which folder the session
was opened in and run it with `--cwd`. If you spawned no helpers, there is nothing to revive: tell the user so.

## Step 2. Know your reference point

**Main path: there was an outage** (the user says so, or tool calls were failing with a usage-limit, billing or
connection error). The reference is the time it began: either a date and time with a time zone (for example
`2025-06-01T14:30:00Z` or `2025-06-01T16:30:00+02:00`; years 2000 to 9999; an impossible or future time is refused),
or a number of minutes ago (`--since-minutes`, up to 10080, which is 7 days; for an older outage use the date and
time). If the start time is not known, use a time you are sure is inside the outage.

**Secondary path: no known outage, one helper looks stuck.** The reference is a first snapshot: take it, wait at least
5 minutes, and only that helper is a candidate (a compare against the first snapshot without `--id` shows the
others; name any other quiet helpers to the user without acting on them):

```
node "<skill>/scripts/liveness.mjs" snapshot --dir "<folder>" --json
```

A snapshot is a small new file in the computer's temporary folder (or at `--out "<new file>"`); it holds the folder,
the time it was taken, and each helper's id, size and time. Its path is the `file` field of the JSON. If the command
reports `"ok": false`, there is no snapshot: stop and tell the user. You may delete snapshot files afterwards.

## Step 3. Build the list, show it, get one yes

First take the **list snapshot** (`snapshot --dir "<folder>" --json`). If it reports `"ok": false`, do not ask the
user anything: tell them the check could not save its snapshot, and stop. Then build the list with a compare run
right after it, using the reference from step 2:

```
node "<skill>/scripts/liveness.mjs" compare --dir "<folder>" --since <outage start, with a time zone>
node "<skill>/scripts/liveness.mjs" compare --dir "<folder>" --since-minutes <minutes since the outage began>
node "<skill>/scripts/liveness.mjs" compare --dir "<folder>" --snapshot "<first snapshot>" --id <that helper>
```

(the third form is the secondary path). The outage comparison marks a helper CHANGED only if its modification time is
later than the outage cutoff. Step 4 compares both size and modification time with the list snapshot. A helper goes on
the list only if ALL of these hold:

- its state in that compare is UNCHANGED;
- you spawned it in this session;
- it is not finished (no finished notice has arrived for it).

Leave off, and name to the user: UNREAD entries, helpers of helpers and other ids you did not spawn, finished
helpers, and helpers you believe are running a long, quiet command (a build, a test suite) or are unsure about.
Telling a stalled helper from one running a long, quiet command is your judgement: the check cannot see it. You may
read the last lines of that helper's transcript yourself to decide; the script never does.

Show the user the list (ids, what each was doing if you know it from its brief, minutes since its file was last
modified) and ask once: "Restart these N helpers in place?" **One yes covers the stop and resume of every helper on
the list, and nothing after that.** If nobody can answer, do not restart anything; report the list.

## Step 4. Restart each helper: re-check, stop, message, record

Before the first restart, make sure TaskStop and SendMessage are loaded (load both with your tool-search tool if not),
so nothing comes between a re-check and its stop. Then, for each helper on the list (only those: an UNCHANGED row for
a helper that is not on the list means nothing here), one at a time, with no other work in between:

1. **Re-check:** `node "<skill>/scripts/liveness.mjs" compare --dir "<folder>" --snapshot "<list snapshot>" --id <id>`.
   Go on only if the row is UNCHANGED and the helper is not finished. Finished: skip it ("finished"). CHANGED: skip
   it ("moved"). Anything else (NEW, GONE, UNREAD, an error): skip it ("inconclusive").
2. **TaskStop** with `task_id` set to its id. Stop before messaging: a message to a running agent is queued "at its
   next tool round" (wording of the SendMessage tool on 2.1.345), and an agent waiting on a model reply that never
   comes may never reach one. Observed on 2.1.345: the main session, the user or the agent itself can stop an agent;
   a subagent cannot stop an agent it spawned (TaskStop refused with "The main session, the user or the agent itself
   can stop task <id>; agent <id> cannot stop it.").
   Judge the reply by its meaning:
   - stopped, or not running with nothing said about its work: go on;
   - its work completed: the helper is finished; do not resume it; report "finished";
   - anything else (a refusal, an unclear reply): tell the user the exact reply and do nothing more for this helper.
3. **SendMessage** with `to` set to the same id (the raw id, even if the helper also has a name: a newer agent can
   take a name) and `message` set to:

   > Continue your original task. Check the current state of the files you were working on and confirm where you
   > left off before going on. Your original instructions still apply.

   If you know its original brief, add the one constraint from it that matters most (for example "do not commit").
   Observed on 2.1.345: a message to a stopped or finished agent resumes it from its transcript (SendMessage tool
   description: "a send resumes it from its transcript"), and the reply read `Resuming agent <id>` with a shortened
   id. If the reply is anything other than a resume (for example `Message queued ...`), do not send again and do
   nothing more for this helper: tell the user the exact reply.
4. **Record its baseline**, only after the resume reply: wait about 1 minute (so the delivered message has usually
   been written to the transcript), then take a snapshot (`snapshot --dir "<folder>" --json`; it covers the whole
   folder) and note its `file` as this helper's baseline. If it reports `"ok": false`, this helper's outcome will be
   "inconclusive"; go on with the others.

## Step 5. Check each one separately; nothing automatic

For each resumed helper, at least 5 minutes after its own baseline (see "Waiting"), run
`compare --dir "<folder>" --snapshot "<its baseline>" --id <id>` and report one outcome, the first that applies:

1. **finished**: its finished notice arrived (this wins over every other outcome);
2. **inconclusive**: it has no baseline, or the row is NEW, GONE or UNREAD, or the compare failed;
3. **moving**: CHANGED (its file changed after the baseline; usually the helper working again, though a late write
   of the delivered message can look the same);
4. **still silent**: UNCHANGED.

Also report the helpers that were not restarted, and why (finished, moved, inconclusive at the re-check, the TaskStop
reply, the SendMessage reply), and name the helpers of helpers you know of. Do nothing automatic after this report.

A replacement needs the still-silent helper's **original brief** (its goal and constraints): the prompt you gave it
when you spawned it in this session, or a brief the user gives you for it. If you have neither, do not offer a
replacement: tell the user which helper it is and that its brief is missing, and ask them for it. With the brief in hand, ask the user separately for
each still-silent helper: "Start a fresh helper on <id>'s unfinished work?" Only on a yes for that helper: re-check it
(`compare ... --snapshot "<its baseline>" --id <id>`: go on only if UNCHANGED and not finished), TaskStop it (judged
as in step 4.2: go on only on stopped, or not running with nothing said about its work; a reply that its work
completed means finished: no replacement; anything else: tell the user and stop), then start a FRESH agent with the
original brief, plus a note that an earlier helper may have done part of it: check the files that brief names before
continuing. In a git project, `git status --short` shows what changed, but those changes can be the user's or other
helpers' as well. Tell the new agent: "Inspect the files named in the brief, preserve existing changes, and
attribute an edit to the earlier helper only when there is evidence it made the edit." Commit
nothing until the new agent's work has been checked.

## While helpers run

An agent that stalls early leaves nothing else to notice, so it helps to check on a clock (every 15 minutes, or on a
schedule if your setup has one) rather than only when something seems wrong. Use consecutive snapshots: at each check,
compare the folder with the snapshot from the previous check (`compare --dir "<folder>" --snapshot "<previous>"`),
then take a new snapshot for the next check (the first check only takes a snapshot). A fixed reference would keep showing a helper as CHANGED after it moved
once and then stalled. A helper of yours that is UNCHANGED since the previous check and has no finished notice is
worth a look; a check never restarts anything by itself. To restart one, follow the secondary path of step 2 (the
previous check's snapshot can be its first snapshot) and steps 3 to 5, with their yes; if several are quiet, take
them one helper at a time, as the secondary path says.

## Dry run

If the user types `/revive-agents dry run`, run:

```
node "<skill>/scripts/liveness.mjs" --example
```

It copies five made-up helper files (ex01 to ex04 and ex06) from `<skill>/examples/sample-session/subagents/` to a scratch
folder, sets their ages, adds a folder named `agent-ex05.jsonl` where a file should be, compares them with an outage
that began 30 minutes ago, and deletes the copy. It exits 3 because ex05 is UNREAD on purpose (it stays UNREAD however
often you run it). Read the story in `<skill>/examples/sample-session/ages.json` (which helpers "you" spawned, which
sent a finished notice), then walk steps 3 to 5: say which helpers go on the list, the one question you would ask,
and the commands and tool calls you would make (the scratch copy is already deleted, so write `<folder>` for its
path and `<list snapshot>` for the snapshot you would take). Do NOT call TaskStop or SendMessage: these ids are made up. Then tell the user the dry run is done and that it
did not exercise a real outage.

## Self-test

`node "<skill>/scripts/liveness.mjs" --self-test` checks the script; its last line reads `self-test: N of N passed`
(it may add "K skipped" with the reason, for checks the computer cannot run, such as making a link or a pipe).

## Limits

- Between Claude's last check of a helper and its stop there is a short window in which the helper can start moving
  again or finish; Claude re-checks immediately before each stop attempt, and sends the resume message only after an
  accepted stop reply, to keep that window small, not to close it.
- Helpers started by other helpers are not restarted; Claude names those whose ids it knows.
- The check reports only each file's size and modification time. It cannot tell a stalled helper from a finished one
  (the finished notice does that) or from one running a long, quiet command (your judgement does that).
- It relies on where Claude Code 2.1.345 kept helper transcripts. If a later version moves them, `sessions` reports
  no project folder or NO-SUBAGENTS, or lists folders without your ids, and you find the session with the user.
- A file that changes while it is being looked at can be reported by its old or new details; the next compare
  settles it.
- It cannot make an outage on demand, so the restart steps were checked against made-up files and a live probe of the
  tools' replies on Claude Code 2.1.345, not against a real outage on that version.
