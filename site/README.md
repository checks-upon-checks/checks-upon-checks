# site

The pages for checksuponchecks.com: `index.html` sells /consult and `copywriting.html` sells copywriting (served at
`/copywriting`). Both are static, with inline CSS and two fonts self-hosted in `fonts/` (SIL Open Font License, licence
files beside them). Their Buy buttons link to each skill's checkout on Stripe. The style and pictures of `index.html` are
written in `../tools/desk-page/` and put in place by its `build.mjs`; `desk.webp` is the wooden desk behind the page, drawn
by `desk.html` there.

Also served: `privacy.html` (the privacy page, linked from the footer; same style as `copywriting.html`, same analytics),
`index.md` (the /consult page as Markdown, for AI agents), `llms.txt`, `robots.txt`, `sitemap.xml`, and the share images
`og.png` and `og-copywriting.png` (rendered from the HTML files in `../tools/share-image/` by its `render.ps1`).

The page loads PostHog with in-memory persistence (no cookie, no local storage). Its events: `$pageview`,
`buy_click` with `button` `hero` or `final` (`copywriting_hero` or `copywriting_final` on that page), and `faq_reached`. Add `?internal=1` to a test visit's URL to tag its
events `is_internal`.
