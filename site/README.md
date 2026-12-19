# site

The pages for checksuponchecks.com: `index.html` sells /consult and `copywriting.html` sells copywriting (served at
`/copywriting`). Both are static, with inline CSS and two fonts self-hosted in `fonts/` (SIL Open Font License, licence
files beside them). Their Buy buttons link to each skill's checkout on Stripe.

Also served: `privacy.html` (the privacy page, linked from the footer; same style and analytics as the landing page),
`index.md` (the /consult page as Markdown, for AI agents), `llms.txt`, `robots.txt`, `sitemap.xml`, and the share images
`og.png` and `og-copywriting.png` (rendered from the HTML files in `../tools/share-image/` by its `render.ps1`).

The page loads PostHog with in-memory persistence (no cookie, no local storage). Its events: `$pageview`,
`buy_click` with `button` `hero` or `final` (`copywriting_hero` or `copywriting_final` on that page), and `faq_reached`. Add `?internal=1` to a test visit's URL to tag its
events `is_internal`.
