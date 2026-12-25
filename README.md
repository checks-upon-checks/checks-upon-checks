# Checks Upon Checks

Claude skills that check their work.

What each free skill checks: grokbot-x-research checks Grok's finds against the source pages it opens, and
revive-agents has Claude recheck each listed helper before trying to stop it.

## Free skills

| Skill | What it does |
|---|---|
| [grokbot-x-research](plugins/grokbot-x-research/skills/grokbot-x-research/README.md) | Claude writes a prompt asking Grok to search X for what people have built or measured on your question, then checks Grok's finds against the source pages it can open and tells you which hold up and which stay unchecked. |
| [revive-agents](plugins/revive-agents/skills/revive-agents/README.md) | After an outage, flags this session's unfinished helpers with unchanged records. With one approval, Claude rechecks each candidate, tries to stop those still eligible, and asks the same agent to resume after an accepted stop reply. |

## Install

In Claude Code:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install grokbot-x-research@checks-upon-checks
/plugin install revive-agents@checks-upon-checks
```

Each skill's README also has steps to install it by hand from a copy of this repository.

## Paid skills

[/consult](https://checksuponchecks.com/consult), [copywriting](https://checksuponchecks.com/copywriting) and
[design-pass](https://checksuponchecks.com/design-pass) are on sale at checksuponchecks.com.

## Working on this repository

Turn on the secret check once in each clone. It needs Node.js. It is a help, not a guarantee: the top of
`scripts/check-staged-secrets.mjs` lists some of what it misses.

```
git config core.hooksPath .githooks
```

## License

The free skills in this repository are released under the [MIT License](LICENSE). Paid skills are sold separately
under their own terms and are not part of this repository.
