# grokbot-x-research

Ask a question, and Claude writes a prompt asking Grok to search X for what people have built or measured about it.
Claude then checks Grok's finds against the source pages it can open (the paper, the code, the write-up) and tells you
which finds those pages support and which stay unchecked.

## Install

In Claude Code:

```
/plugin marketplace add checks-upon-checks/checks-upon-checks
/plugin install grokbot-x-research@checks-upon-checks
```

Then start a new Claude Code session, type `/grokbot`, choose grokbot-x-research from the list that appears, and add
`dry run` to try it on a bundled, made-up Grok reply.
You need Node.js 18 or newer and internet access for the source checks. For a real run you also need Grok, where you
paste the prompt yourself.

## What it runs, sends and fetches

- Claude writes the prompt for Grok to a file, `PROMPT.txt`. You paste it into Grok yourself and paste Grok's answer
  back. The skill does not log in to X or Grok and does not submit the prompt for you.
- To check finds, the skill's script (`skills/grokbot-x-research/scripts/grok-result.mjs`, plain Node.js with no
  packages to install) makes GET requests to primary URLs from Grok's answer. It can also fetch derived GitHub URLs
  and repositories named by fetched sources, and it follows permitted redirects. Which sources it requests, and how
  it paces and stops, are set out in `SKILL.md` and the script.
- The skill saves prompts, replies, fetched pages and a URL history under `grokbot-x-research` in your home folder by
  default; set `GROKBOT_HOME` to use another folder. The history also keeps unchecked X post URLs and URLs Grok
  rejected. Replies and pages can contain people's names or X handles.
- The prompt goes to Grok, so keep names of clients, people or anything private out of your question.

The full guide, with a worked example: [skills/grokbot-x-research/README.md](skills/grokbot-x-research/README.md).
Released under the MIT License.
