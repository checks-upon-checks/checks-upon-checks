# Checks Upon Checks

Claude skills that check their work.

What each free skill checks: grokbot-x-research checks Grok's finds against the source pages it opens,
revive-agents has Claude recheck each listed helper before trying to stop it, and daybreak-review has Claude try to
trace each finding in a security report through your code.

## Free skills

| Skill | What it does |
|---|---|
| [grokbot-x-research](plugins/grokbot-x-research/skills/grokbot-x-research/README.md) | Claude writes a prompt asking Grok to search X for what people have built or measured on your question, then checks Grok's finds against the source pages it can open and tells you which hold up and which stay unchecked. |
| [revive-agents](plugins/revive-agents/skills/revive-agents/README.md) | After an outage, flags this session's unfinished helpers with unchanged records. With one approval, Claude rechecks each candidate, tries to stop those still eligible, and asks the same agent to resume after an accepted stop reply. |
| [daybreak-review](plugins/daybreak-review/skills/daybreak-review/README.md) | Claude writes a defensive security review prompt from your code's own entry points; you run it in OpenAI's Codex with Daybreak; Claude then tries to trace each finding through your code and marks what it could not settle. Running it with Daybreak needs access that only OpenAI gives and does not guarantee. |

## Install

In Claude Code:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install grokbot-x-research@checks-upon-checks
/plugin install revive-agents@checks-upon-checks
/plugin install daybreak-review@checks-upon-checks
```

Each skill's README also has steps to install it by hand from a copy of this repository.

## Paid skills

These paid skills have their own pages at checksuponchecks.com:
[/consult](https://checksuponchecks.com/consult), [copywriting](https://checksuponchecks.com/copywriting),
[design-pass](https://checksuponchecks.com/design-pass), [usability-audit](https://checksuponchecks.com/usability-audit) and
[research-check](https://checksuponchecks.com/research-check).

## Working on this repository

Turn on the secret check once in each clone. It needs Node.js. It is a help, not a guarantee: the top of
`scripts/check-staged-secrets.mjs` lists some of what it misses.

```
git config core.hooksPath .githooks
```

## License

The free skills in this repository are released under the [MIT License](LICENSE). Paid skills are sold separately
under their own terms and are not part of this repository.
