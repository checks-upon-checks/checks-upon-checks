# daybreak-review

Claude reads your code and writes a security review prompt built from its real entry points: sign-in, money, access,
uploads, scheduled jobs. You run the prompt in OpenAI's Codex with Daybreak on and paste the report back; Claude then
tries to trace each finding through your code, marks what it could not settle, and says what to fix first.

**To run the review with Daybreak you need access that only OpenAI can give.** This skill does not grant it, and OpenAI does not guarantee
approval. OpenAI sets out who can apply on its
[help page](https://help.openai.com/en/articles/20001259-daybreak-trusted-access-troubleshooting). This is an
independent skill, not made or endorsed by OpenAI.

## Install

In Claude Code:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install daybreak-review@checks-upon-checks
```

Then start a new Claude Code session and type `/daybreak-review:daybreak-review dry run` to try it on a made-up app and a made-up
report. The dry run needs neither Codex nor Daybreak access.

## What it runs, sends and fetches

- The plugin is instructions, a prompt template and a made-up example. It has no script. The example app is only read, never
  run.
- Claude reads your project and writes the prompt to a file. You paste it into Codex yourself. The skill tells Claude never
  to start Codex.
- **Two services receive code from your project:** the one your Claude Code uses and, through Codex, OpenAI's. Before it reads
  your code, Claude asks whether you own it or are authorized to have it reviewed, and whether you are allowed to send it to both. It
  is told to stop unless you say yes to each.
- Claude is told to run one Git command, `git rev-parse`, on each new folder before it writes there, to see whether it is inside a
  Git project.
- Prompts, reports and checks are saved in a `daybreak-review` folder in your home folder, or in
  another place you name.
- The plugin has no code that sends anything to Checks Upon Checks.

The full guide, with its limits: [skills/daybreak-review/README.md](skills/daybreak-review/README.md). Released under the MIT License.
