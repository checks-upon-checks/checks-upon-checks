# The packaging pass (every skill, before it ships)

Learned on grokbot-x-research, 2026-12-09: the first clean-machine run found a real bug the author's machine never
showed, and two review rounds found more. A skill is not ready because it works for its author.

1. **Copy, never edit in place.** Build from a copy of the author's installed skill; the installed copy changes only
   on the author's say-so.
2. **Strip.** Personal paths, names, workspace habits, internal ids and vocabulary, run history, fixtures taken from
   real runs. Replace paths with a state folder under the user's home (overridable by an environment variable).
3. **Cross-platform.** Windows and macOS: no PowerShell-only or bash-only steps in the skill's instructions; scripts
   use Node's file and path functions.
4. **Self-test, with proof it can fail.** One mutation turns it red, restore turns it green, the restored file is
   byte-identical (hash).
5. **Fresh-agent dry run.** `claude -p` from an empty folder with a scratch state folder, following the skill end to
   end on a shipped sample; ask it to list every unclear or impossible instruction. Repeat after fixes.
6. **Codex review** (read-only, banner workdir checked): anything private left? can a fresh user reach a result?
   Disposition every finding; on the second appearance of a defect class, stop patching and claim less (Limits).
7. **Claims pass** on the README's factual sentences; adopt the narrower sentence for each refuted one.
8. **README** for a non-engineer: what it does in two sentences, what they need, install (the Claude desktop Code tab
   paste-in install first, manual second), a worked example, what the statuses mean.
9. **Privacy grep** of the final package, then zip and unzip-test it. Build the zip from the commit with
   `git -c core.autocrlf=false -c core.eol=lf archive`: on a Windows machine with `core.autocrlf=true`, plain
   `git archive` writes CRLF line endings into the zip. Compare each unzipped file with its committed blob
   (`git hash-object --no-filters`), not with the working tree, then run the self-test from the unzipped copy.
