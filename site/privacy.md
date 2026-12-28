# Privacy

Checks Upon Checks is made by Skylark Creations LLC. This page describes our website analytics, checkout and downloads,
and how our free skills use data. Questions: [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com).

## This site

- We load PostHog's browser library to count page views. We set it to keep analytics state in memory and turn off
  session replay and automatic click tracking.
- We record when the questions section first comes into view and which Buy button you click. Our page-view analytics are
  set up to include campaign tags and the referrer when your browser provides one.
- Your browser connects to PostHog directly, so PostHog receives your IP address, can store it, and works out an
  approximate location from it, such as your city. It also receives browser details such as the user agent.

## Buying a paid skill

- You enter your payment details in Stripe Checkout. Under Stripe Managed Payments, Link sends the receipt.
- After you pay, Stripe sends you to our download page. Our download service reads the Stripe checkout session, with its
  line items, to check your purchase, and shows a download button.
- The download service's own log records each lookup's outcome without your checkout session id or email address. We
  cache paid results by checkout session id; a reload can reuse the result for up to 10 minutes, and expired entries can
  stay in memory until they are overwritten, evicted or the service restarts.
- Render, our hosting provider, keeps request logs for the download service: the request address, the client IP address
  and the user agent. The thank-you address contains your Stripe checkout session id; the download address contains a
  15-minute download token. While your order shows as paid, the thank-you address works as a download link, so anyone
  with access to those logs could use it.
- Email [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com) with questions; your message shares your email
  address and anything you include. For a refund, include your receipt.

## The skills themselves

- None of the free skills has dedicated usage reporting. The revive-agents script makes no network requests. The
  grokbot-x-research skill requests source pages, which can include our site if it is a source or a redirect
  destination; its requests identify the checker in the user agent. It saves prompts, Grok's replies and fetched pages
  on your computer.
- With daybreak-review, in a full review of your project, the AI service your Claude Code session uses receives the code
  Claude reads, and OpenAI receives the code Codex reads when you run the review. You paste the prompt into Codex
  yourself, and Claude reads the report you bring back in your Claude Code session, so it goes to the AI service that
  session uses. Claude Code can load some project files by itself before the skill asks whether you may share them, so
  be sure of that before you open the project. The skill runs no scripts. Prompts, reports and checks are saved on your
  computer.
- What each free skill runs, sends and fetches is in its README.
- With /consult, Claude reads the files and prompt in your Claude Code session before you send them, and the files you
  attach and the prompt you paste into another company's chat app go to that company.
- With copywriting, Claude reads your brief and copy in your Claude Code session. A prompt you paste into another
  company's chat app carries the brief and the copy; the prompt and anything you attach go to that company.
- With design-pass, Claude reads your code and the pictures of your screens in your Claude Code session, so they go to
  the AI service that session uses.
- With usability-audit, a script tries each web page you name twice, in a browser on your computer, and Claude may try
  again if that fails, so those sites can get the visits. Claude reads the pictures and the words of those pages in your
  Claude Code session, so they go to the AI service that session uses.
- With research-check, a prompt you paste into another company's tool can hold facts about you, and it goes to that
  company. A script on your computer then tries web addresses taken from the reports you bring back, so those sites can
  get a visit. The AI service your Claude Code session uses receives the files, reports and source pages Claude reads,
  including any page text you provide.

## Contact

[hello@skylarkcreations.com](mailto:hello@skylarkcreations.com)

---

Checks Upon Checks is made by [Skylark Creations LLC](https://skylarkcreations.com/).

Free skills: [checks-upon-checks on GitHub](https://github.com/checks-upon-checks/checks-upon-checks)

Questions: [hello@skylarkcreations.com](mailto:hello@skylarkcreations.com)

[Terms of sale](https://checksuponchecks.com/terms.html) · [Privacy](https://checksuponchecks.com/privacy.html)
