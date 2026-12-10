# checks-upon-checks: agent instructions

@AGENTS.md

Portable rules live in `AGENTS.md`, imported above. Machine-specific notes live in `CLAUDE.local.md`, which git
ignores; never move them into a tracked file.

- **This repo will be public, history included.** Before every commit, grep the staged files for personal names and
  paths, client or internal project names, ids and prices; a hit blocks the commit.
- **Paid skills never enter this repo**, not even for a moment.
- **No skill ships without the packaging pass** (`docs/packaging-pass.md`), including its mutation proof, the
  fresh-agent dry run, the cross-family review and the claims pass. When a review finds the same defect class a second
  time, stop patching and make the skill claim less.
