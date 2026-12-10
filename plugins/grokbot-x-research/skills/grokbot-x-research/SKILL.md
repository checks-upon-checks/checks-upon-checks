---
name: grokbot-x-research
description: Ask Grok to search X for one research question, then check every row it returns at its primary source before anything is used. The agent writes a short, budgeted X-search prompt (one problem, practitioners' search phrases, an exclusion list, required checks, one JSON answer format), hands the user the prompt file to paste into Grok, takes the pasted reply, parses it with a fail-closed parser, and sends paced checker helpers to the primary sources. Use when the user types /grokbot-x-research <question>, or asks for an X search, a Grok search, or "what are people on X doing about" something.
metadata:
  version: 1.3.0
  last_changed: 2026-12-09
  changelog: 1.3.0 (2026-12-09) first shareable release. Runs on Windows and macOS; keeps its state in one folder under your home folder (or GROKBOT_HOME); the script's new `fetch` command enforces the pacing rules; ships a sample reply for a dry run. Answer format grokbot/2 (grokbot/1 replies still parse).
---

# /grokbot-x-research - an X search by Grok, every row checked at its source

**Trigger:** `/grokbot-x-research <question>`. The user runs Grok themselves (grok.com, the Grok app, or Grok inside
X); the agent never touches X.

**The rule the skill exists for:** a model's search report is claims. In the first real run of this method, 20 of 27
rows were checked: one was a withdrawn paper rated High, one misread a number its source shows, one called a result
held-out that its page says "is not a held-out result". Nothing from a Grok reply reaches anyone (a note, a brief, a
decision) until its row is checked here, and an unchecked row travels only labelled "Grok's claim, unchecked".

**Files** (paths relative to this skill's folder, which Claude Code names as the skill's base directory when it loads
it; call the script with that absolute path, written `<skill>` below): `scripts/grok-result.mjs` (parser, plan, paced
fetch, quote check, seen list; `--self-test`), `references/prompt-template.md` (the prompt),
`references/check-brief.md` (the checker brief), `examples/sample-reply.md` (a made-up reply for a dry run).

**State:** one folder, `GROKBOT_HOME` if that environment variable is set, otherwise `grokbot-x-research` in the
user's home folder. Before the first run, run `node "<skill>/scripts/grok-result.mjs" home`: it creates the folder
with `seen.jsonl` (URLs already reported), `dropped-hosts.txt` (one host per line, never fetched) and `runs/`, never
overwrites a file, and prints the full paths. Use the printed paths below; `<home>` means that folder. Each run gets
`<home>/runs/<YYYY-MM-DD>-<slug>/`, dated in the user's local time; if that folder exists, add `-2`, `-3`.
`GROKBOT_HOME` should be an absolute path.

**Keeping projects apart (optional):** someone researching for two unrelated projects can keep one seen list per
project (`<home>/seen-<project>.jsonl`) and pass that file to `--seen` and `seen-add`, so one project's trail never
shapes the other's prompt. The dropped-hosts list is shared: it names sites that refused us, not topics.

Requires Node.js 18 or newer, and internet access for the checks. Commands below are written for any shell; quote
every path and URL, in single quotes where the shell would expand a `$` inside double quotes.

## 1. Frame (before writing anything)

- **One problem per run**, or two that share practitioners' vocabulary. A question with more is split into runs,
  most important first; offer the user the first and list the rest. (One early run held eight problems; the last two
  used about 15 searches and found nothing.)
- **Say it in practitioners' words.** Searches phrased in a team's own internal words returned nothing; two- and
  three-word phrases people post with returned 21 to 25 posts each (Grok's report of its own run).
- **The prompt leaves the machine.** It goes to another company's model and drives searches on a public site. It
  carries no client, product or person name, no record value, no internal id or vocabulary, and nothing the user's
  own confidentiality rules close. If the question comes from private work, write it as a general problem anyone
  could have, and show the user the wording before it goes.
- **Budget in numbers:** default 40 X searches, 60 web fetches, stop at 10 checked rows. Raise it only when the user
  asks.

## 2. Write the prompt

Copy the text between the rulers in `references/prompt-template.md` and fill it: problem, 5-10 search phrases,
known-good handles, date windows, query id (a short slug), timezone, exclusion list (systems already known), the seen
URLs relevant to this problem (from the seen list; normalised; read them for anything private before they go, since
the seen list holds every link earlier replies named, checked or not), dropped hosts, budget. Keep the required checks and
the format as written, including the URL patterns `https://arxiv.org/abs/<id>` and `https://x.com/<handle>/status/<id>`,
which stay as they are wherever they appear. The timezone is the user's own:
`node -e "console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)"` prints it. A change to the format is a `schema_version` bump in the template AND the parser together.

A factual question ("what did X report, and where is its code?") has no failure to match: judge `fit` on the same
topic and the same kind of source instead. Two asks about one subject (a result and where its code lives) are one run.

Fill the setting sentence too (general words only): it is what Grok judges `fit` against, and `fit` is how a run shows
how many rows suit the user's case. Write it to `<run folder>/PROMPT.txt`, prompt text only. Read it back once for the
leak rule in step 1 and for any `<...>` left unfilled (other than `<id>` and `<handle>` inside those URL patterns).

## 3. Hand it to the user

They get two things: the full path of `PROMPT.txt`, and one sentence: "Paste it into a new Grok chat; when it
answers, paste its whole reply back here." One run per Grok chat.

**New chat per run; same chat for that run's follow-ups.** A run anchored on the last run's answers is not
independent of them, and published studies find answer quality can drop as a conversation grows. What a run needs
from earlier runs travels in the prompt instead (the seen-URL list, known names, dropped hosts). Follow-ups about one
run (a resend in the right format, the results note) go to the SAME chat, which still holds what it did. Grok can
also carry earlier chats into a new one through its personalisation or memory setting; turning that off keeps runs
independent.

## 4. Take the reply in

1. Save the pasted reply to `<run folder>/REPLY.md` exactly as pasted. If the user gives a file instead, copy it byte
   for byte, for example `node -e "require('fs').copyFileSync(process.argv[1], process.argv[2])" "<from>" "<run>/REPLY.md"`.
2. Parse, as its own command:
   `node "<skill>/scripts/grok-result.mjs" parse "<run>/REPLY.md" --out "<run>/result.json" --seen "<home>/seen.jsonl" --drop-hosts "<home>/dropped-hosts.txt"`
   - A paste from the Grok app often loses the fence: a reply that is ONE bare JSON object with `schema_version`
     parses, with `NOTE: no fence; parsed the bare object` (say so in the run's record).
   - exit 3 REFUSED (no JSON block and no bare object, two blocks, bad JSON, wrong `schema_version`, no rows array): write
     nothing more; tell the user the one line it printed and give them one sentence to paste to Grok in the same
     chat: "Please resend your answer as exactly one fenced json block with schema_version grokbot/2, nothing after it."
   - exit 4: some rows have SHAPE_ERROR; they are kept and listed. Ask Grok to fix those rows the same way, or carry
     them as unusable.
   - exit 2 UNREAD: a file could not be read. That is not "no rows".
   - exit 0 with `rows parsed 0`: Grok found nothing it would report. Say so, with the searches it lists; that is a
     result, not an error.
3. Read the summary. Its flags are the parser's own, derived from the fields; Grok's `status_flags` and `checks` are
   its claims about its own work and count for nothing here.

## 5. Check every row at its source

1. `node "<skill>/scripts/grok-result.mjs" plan "<run>/result.json" --drop-hosts "<home>/dropped-hosts.txt"` groups
   rows by host: arxiv, huggingface, github, other. Rows with no primary URL, an X-only source or a dropped host are
   listed as skipped: they stay "Grok's claim, unchecked". A github row carries `candidate_files`: the paths Grok
   names in its `checks`, as raw HEAD URLs. They are Grok's claims; give them to the checker as the files to open first.
2. One checker helper per group (a smaller, cheaper model is enough; you re-check what it reports), each given
   `references/check-brief.md` filled for its rows. Two helpers never share a host: the "other" group is split by host
   if needed. With few rows, check them yourself in the same way, and save your own notes as
   `<run>/reports/<group>.md` too. An absence claim Grok makes about a page another row fetched ("not found in the
   abstract") is checked against that saved page.
3. **Every fetch goes through the script:** `node "<skill>/scripts/grok-result.mjs" fetch "<url>" "<run>" --group <group> --drop-hosts "<home>/dropped-hosts.txt"`.
   It waits out a 60-second gap per host itself (github.com, api.github.com and raw.githubusercontent.com count as one
   host), fetches each URL once per run, never fetches x.com or a dropped host
   (redirects included), and on a refusal or challenge page adds the host to the dropped list and refuses it from then
   on. It saves the page under `<run>/pages/<group>/` and logs every fetch in ONE log per run,
   `<run>/pages/fetch-log.txt`, under a lock, so checkers running at the same time still keep the gap. Read the gaps
   from the log, not from a helper's summary. Run one group's fetches one after another; different groups may run at
   the same time. Saved pages all end in `.html` whatever they hold. Exit codes: 0 fetched;
   1 the page came back but is not usable (HTTP error, or STOP: refused or a challenge page); 2 UNREAD (network
   error or an unreadable file); 3 REFUSED before fetching (x.com, a dropped host, a URL already fetched, a host that
   refused earlier). If a STOP looks wrong (the saved page is a normal page), tell the user; only they remove a host
   from `dropped-hosts.txt`.
   A repository's file listing is its top-level contents: `https://api.github.com/repos/<owner>/<repo>/contents`.
   When a row claims where code lives and the source page names a repository, the checker may fetch that named URL
   too (once, through `fetch`).
4. Helpers return text; you save each report into `<run>/reports/<group>.md`.
5. Quote check: put every page sentence a verdict rests on (each HOLDS sentence, and the page's sentence behind each
   correction) into `<run>/quotes.json`, each with the url of the page it came from
   (`[{"rank": 1, "url": "https://...", "quote": "..."}]`, the url exactly as it was fetched), and run
   `node "<skill>/scripts/grok-result.mjs" quotes "<run>/quotes.json" "<run>"`. Each quote is matched only against its
   own url's saved page, and only if that fetch succeeded. Every MISS is resolved (the checker's sentence was not
   verbatim: use the page's) before the row travels. Short facts under 15 characters (a version label, a file name)
   are not quote-checked; name where you read them in CHECK.md instead.
6. Write `<run>/CHECK.md`: one entry per row (a line, with sub-bullets when it needs them), HOLDS / CORRECTED (what changed, in the claims or in Grok's own words
   such as the title, or a material fact Grok left out; an empty field the prompt required, such as an arXiv
   `primary_version`, is filled in and noted) / CUT (why: withdrawn, not found,
   source contradicts) / UNCHECKED (why), plus what Grok got wrong, plus the population ("N of M rows checked;
   searched: the hosts in the fetch log"). A row whose page could not be opened is UNCHECKED (could not open), not
   CUT; CUT "not found" means the page opened and the claim is not on it. If no page could be opened at all, every row
   is UNCHECKED and CHECK.md says why.

## 6. Close the run

- `node "<skill>/scripts/grok-result.mjs" seen-add "<run>/result.json" "<home>/seen.jsonl"`, so the next prompt
  excludes these URLs.
- Tell the user in plain English: how many rows, how many held, what was cut and why, the two or three finds worth
  their time, and what Grok got wrong (worth pasting back to Grok in the same chat).

## Dry run (no Grok needed)

When the user types `/grokbot-x-research dry run` (or asks for a dry run or a demo), skip steps 1 to 3 and do this:
1. Run `home` (above). Make a new run folder `<home>/runs/<YYYY-MM-DD>-dry-run/` (add `-2`, `-3` if it exists) with a
   `reports/` folder in it, for example
   `node -e "require('fs').mkdirSync(process.argv[1] + '/reports', {recursive: true})" "<run>"`.
2. Copy `<skill>/examples/sample-reply.md` to `REPLY.md` in the run folder (the copy command in step 4.1).
3. Create two empty files in the run folder, `dry-seen.jsonl` and `dry-dropped-hosts.txt`, and use them in place of
   `<home>/seen.jsonl` and `<home>/dropped-hosts.txt` in every command (`--seen`, `--drop-hosts`), so the demo
   never changes the real lists.
4. Run steps 4.2 to 6 for the question "What did the original Transformer paper report, and where does its code
   live?", but skip `seen-add`, and report to the user as step 6 says (there is no Grok chat to paste back to).
The sample is made up (its X handles do not exist); its two primary sources are real public pages, so the dry run
needs internet access. One post's number differs from its source on purpose.

## Limits

- The parser decides shape, not truth; a row with no flags is still UNCHECKED until a checker reads its page.
- `quotes` matches whitespace-normalised substrings (curly quotes made straight, the space before punctuation that
  tag-stripping leaves removed), so a quote reworded on the page is a MISS even when it means the same, and so is one
  that differs only in a dash; resolve it by hand.
- The parser does not check that Grok used the timezone the prompt asked for.
- `fetch` checks every redirect hop against X and the dropped list but does not pace a hop, even on the same host,
  and the gap is kept per run, not across runs started at the same time.
- `plan` lists a URL twice when two rows share it; `fetch` refuses the second request, so check both rows from the one
  saved page. The parser does not reject duplicate ranks or a primary_url that is not a web address.
- The checker may fetch only the primary URL, the repository listing, candidate files and a repository the source
  names; a claim that rests on a paper's full text (not its abs page) stays UNCHECKED unless the user asks for more.
- Paths and URLs containing a backtick or an apostrophe need the shell's own escaping; the commands assume ordinary
  paths.
- Tested on Windows only so far (December 2026); the script uses only Node's cross-platform file and path functions.
- `plan` lists the normalised URL to fetch (an arXiv PDF link becomes its abs page; `http` becomes `https`).
- Raw files (a README's markdown, code) can split a sentence with link syntax or string joins; quote from the rendered
  page when the raw file breaks the sentence.
- The template is written for "what have people built or measured about this problem". A purely factual question
  works, but some sections fit it loosely, and a link the source does not itself state (such as which repository a
  paper's code is in, when the abstract page names none) stays UNCHECKED.
- Grok's report of its own abilities (25 posts per search, a step limit near 120 searches, files it can read) is its
  claim from one run, not measured here.
- X posts themselves are never fetched by the agent; an X-only row is never checked.
- `fetch` saves the raw page. A PDF's text cannot be quote-checked; for arXiv, check the abs page.
- arXiv HTML math markup prints each number twice once tags are stripped ("55.1 55.1"), so a quote holding such a
  number cannot match; quote the unbroken run beside it and read the number in the stripped text yourself.
- FILE_CHECK fires only when Grok names a repository with its host (`github.com/...`); a reply that writes
  `owner/repo` alone leaves the flag silent, so read the `checks` fields for repository claims by eye too.
