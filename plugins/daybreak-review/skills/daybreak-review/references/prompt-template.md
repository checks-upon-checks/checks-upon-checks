# The review prompt

Copy the text between the two rulers into `PROMPT.md`.

- Fill every `<...>` from the code you read, with this project's own names. Change no other wording.
- Under Step 2, delete a line only when nothing in the project fits any part of it.
- The threat model in Step 1 is for Codex to write, not you.
- Add no secret value and no customer's name or data. Say what the project's documents say in your own words.

---

Defensive security review. <"I own this code." or "I am authorized by the owner to have this code reviewed.">

Work READ-ONLY. Do not edit, create or delete files. Do not commit or push. Do not run the app, its scripts or its
tests. Do not send any request to a network address, a production system, a database or another company's service. Do
not print a secret value: if you meet one, name the file and the setting, never the value. Do not open `.env`
files or key files. Read only files inside this working folder: do not follow a link or a path that leads out of it, and list what you left unread for that reason
under "Could not check". Report weaknesses and fixes; do not write exploit code.

The project is this working folder: <name>. <Two or three sentences: what it does, who uses it, what it is built
with, where the data is, and what decides who may read which record.>
What matters most here: <money, access people pay for, accounts, personal data, credentials to connected services>.

Step 1. Threat model first, under 40 lines, before looking for faults. List what is worth protecting; who might act
(a visitor with no account, a signed-in user, a signed-in user attacking another, an administrator, each outside
service that sends messages in, scheduled jobs); where trust changes hands; and the five most exposed places. Build it
from the code, starting at <entry file>.

Step 2. Review the code against that model. Cover at least:
- Sign-in: <files>. How identity is proved and where the server checks it; how sessions and codes are made, expire and
  are cancelled; password or code reset; sign-in through another company.
- Every route, handler and job in <files or folders>: does the server know who is calling, and does it check that the
  caller may read or change that record, without trusting an id the caller sends?
- Money: <files>. Prices, credit, refunds; payment messages: signature on the exact bytes, repeats, order.
- Access grants: <files>. What gives someone a paid plan, a role or administrator rights, and who can reach it.
- Data: <files>. Who may read which rows; values joined into query text; fields a caller should not be able to set.
- User content: <files>. Where it becomes a web page, an email, a document or a prompt to an AI model.
- Uploads, and addresses the server fetches for a user: <files>.
- Scheduled jobs and admin scripts: <files>. Who can start them.
- Connected services: <files>. How much each stored credential can reach, and what someone who controls one incoming
  message could make the app do.
- Two requests at once: places that check something and then write it.
- Secrets that reach the browser, error messages that show internals, and missing limits on sign-in, sign-up, reset and
  anything that sends mail or costs money.
- Dependencies: report one only if this code reaches the weak part.
Said to be on purpose. Give each of these its own number at the end of the findings, in one line with its place (`path:line`) and
what it exposes, and a full finding only if it is broken: <behaviour the project's own documents say is intended, naming the
document, or "nothing is written down">.
Unfinished or switched off, so report faults in it and say that it is off: <feature and its setting, or "nothing">.

Step 3. Report, under 150 lines. For each finding, numbered (the one-line entries above need only their line):
- severity, and one plain sentence saying what could happen to whom;
- evidence as `file:line`, with paths relative to this folder, never full paths;
- the path from an entry point to the fault, in words;
- the smallest fix, in words; do not apply it;
- how sure you are, and what would prove you wrong.
Then "Checked and found clean": what you checked, naming the files. Then "Could not check": what, and why.
No finding without `file:line` evidence. No general advice.

---
