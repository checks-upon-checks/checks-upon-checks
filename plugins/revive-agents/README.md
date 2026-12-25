# revive-agents

If you run background helper agents in Claude Code, use this after an outage: Claude lists your session's unfinished
helpers whose records have not changed since it began and, after your yes, tries to stop each one and ask it to carry on.

What its check prints for six made-up helpers:

```
example: made-up helpers; the outage began 30 min ago (UNCHANGED = not modified since then)
UNREAD     ex05  last change unknown  reason: not a regular file (never opened)
UNCHANGED  ex04  last changed 90 min ago
UNCHANGED  ex02  last changed 42 min ago
UNCHANGED  ex03  last changed 35 min ago
CHANGED    ex06  last changed 10 min ago
CHANGED    ex01  last changed 2 min ago
compare: 6 helper(s) in <example copy>; unchanged 3, changed 2, new 0, gone 0, unread 1
```

UNCHANGED alone does not mean stuck. In this example `ex04` had already finished, so the skill tells Claude to leave it
alone and ask you about restarting `ex02` and `ex03`. `ex05` is there to show an entry the check cannot judge.

## How it works

After an outage (your plan's usage limit ran out, tokens were exhausted, the connection dropped), Claude Code's
background helper agents can stay silent instead of picking up again. This skill flags the readable helper records
whose last-modified time is at or before the outage start you give. After one yes from you, Claude re-checks each
listed helper, tries to stop those still eligible, and, when the stop reply is accepted, asks each to resume from its
own record, using the same helper id.

## Install

In Claude Code:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install revive-agents@checks-upon-checks
```

Then start a new Claude Code session, type `/revive`, choose revive-agents from the list that appears, and add
`dry run` to try it on six made-up helpers. You need
Node.js 18 or newer.

## What it runs, sends and fetches

- The skill's script (`skills/revive-agents/scripts/liveness.mjs`, plain Node.js with no packages to install) scans
  the names, sizes and last-modified times of the helper record files in your Claude Code project data folder, without
  opening those records. For comparison, the script reads the file supplied to `compare --snapshot` and validates its
  format and folder path.
- The script makes no network requests.
- Its snapshot command creates one new file and refuses to overwrite an existing one. The dry run and the self-test
  write scratch files.
- Claude may read the last lines of a helper's record when judging whether it is stalled. It stops and messages only
  helpers this session started, with Claude Code's own tools, after your one yes.
- The plugin has no code that sends anything to Checks Upon Checks.

The full guide, with its limits: [skills/revive-agents/README.md](skills/revive-agents/README.md). Released under the
MIT License.
