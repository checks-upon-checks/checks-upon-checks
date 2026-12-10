# AGENTS.md: checks-upon-checks

A Skylark Creations project, opened 2026-12-09. **Checks Upon Checks** packages Claude skills that check their work:
some free (this repo), some paid (a separate private repo). Sites: checks-upon-checks.com and checksuponchecks.com.

## The two repos, and why two

- **This repo** becomes PUBLIC at launch: the site (`site/`), the free skills (`plugins/<skill>/`), and the Claude
  Code install source (`.claude-plugin/marketplace.json`). It stays private until David says launch.
- **`checks-upon-checks-paid`** stays private permanently. Paid skills never enter this repo, not even briefly:
  once this repo is public, its whole history is public.

## Rules that bind every change here

1. **Nothing private travels.** No client names or client material, no internal codenames, ids or project names, no
   personal paths, no run history, no plans or prices before they are announced. Grep before every commit. Internal
   notes live in the private repo or in `CLAUDE.local.md` (git-ignored).
2. **Every skill passes the packaging pass before it ships** (`docs/packaging-pass.md`): self-test with a red/green
   mutation proof, a dry run by a fresh agent in an empty folder, a cross-family (Codex) review, a claims pass on the
   README's factual sentences.
3. **A skill born from client work needs a clean-origin check** before it is even a candidate.
4. **Public and money acts need David's yes, each time:** making a repo public, publishing the site, creating Stripe
   products or Payment Links, posting anywhere.
5. Each plugin is one skill: `plugins/<name>/.claude-plugin/plugin.json` plus `plugins/<name>/skills/<name>/`.
   Add it to `.claude-plugin/marketplace.json`. Keep versions in step in both files.

## Install line users will type

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install grokbot-x-research@checks-upon-checks
```

## State

The skill list and the launch checklist live in the private repo (`../checks-upon-checks-paid/docs/plan.md`).
