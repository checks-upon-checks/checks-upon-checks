# site

The pages for checksuponchecks.com: `index.html` is the home page, a made-up mistake from the /consult example, then a shelf of eight skills (/consult, copywriting,
usability-audit, research-check and design-pass with their Buy buttons, three free ones with links to their folders on GitHub); `consult.html` sells /consult (served at `/consult`), `copywriting.html` sells copywriting (served at
`/copywriting`) `design-pass.html` sells design-pass (served at `/design-pass`),
`usability-audit.html` sells usability-audit (served at `/usability-audit`) and `research-check.html` sells research-check
(served at `/research-check`). All are static, with inline CSS and two
fonts self-hosted in `fonts/` (SIL Open Font License, licence files beside them). Their Buy buttons link to each skill's
checkout on Stripe. The style and pictures of `consult.html` are written in `../tools/desk-page/` and put in place by its
`build.mjs`; `desk.webp` is the wooden desk behind both it and the home page, drawn by `desk.html` there. `index.html` is
written whole by `../tools/shelf-page/build.mjs`, which copies the analytics, fonts, menu and footer from `consult.html`
and each Buy link from the skill's own page. After any change to a page run `node --test tools/shelf-page/build.test.mjs`.

Also served: `privacy.html` (the privacy page, linked from the footer; same style as `copywriting.html`, same analytics),
`terms.html` (the terms of sale for the paid skills, linked from the footer; made from `privacy.html`'s frame),
`robots.txt`, `sitemap.xml`, and the share images `og-home.png` (the home page), `og.png` (/consult),
`og-copywriting.png` and `og-design-pass.png` (rendered from the HTML files in `../tools/share-image/` by its `render.ps1`).

For AI agents: each page names its Markdown copy in a `<link rel="alternate" type="text/markdown">`. `index.md` and
`consult.md` are kept by hand; `copywriting.md`, `design-pass.md`, `usability-audit.md`, `research-check.md`, `privacy.md` and `terms.md` are written from the built pages by
`../tools/md-pages/build.mjs` (run it after any of those pages changes; `--check` says whether they are current). `llms.txt` is
the index for agents, kept by hand; `llms-full.txt` is llms.txt's summary followed by the eight Markdown copies, written by
`../tools/llms-full/build.mjs` (run it after any of those files changes; `--check` exits 1 when it is stale). The home
page's structured data lists those eight skills, from the same words as its shelf.

The pages load PostHog with in-memory persistence (no cookie, no local storage). Their events: `$pageview`,
`buy_click` with `button` `hero` or `final` on /consult (`copywriting_hero` or `copywriting_final` on /copywriting,
`design-pass_hero` or `design-pass_final` on /design-pass, and the same two endings on /usability-audit and /research-check,
`shelf_` and the skill's name on the home page), and `faq_reached`. Add `?internal=1` to a test visit's URL to
tag its events `is_internal`.
