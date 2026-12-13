# site

The landing page for checksuponchecks.com: one static page, `index.html` (no build step), with inline CSS and its two
fonts self-hosted in `fonts/` (SIL Open Font License, licence files beside them). Its Buy buttons link to the /consult
checkout on Stripe.

Also served: `privacy.html` (the privacy page, linked from the footer; same style and analytics as the landing page),
`index.md` (the page as Markdown, for AI agents), `llms.txt`, `robots.txt`, `sitemap.xml` and `og.png`
(the share image, rendered from `../tools/share-image/og.html` by `../tools/share-image/render.ps1`).

The page loads PostHog with in-memory persistence (no cookie, no local storage). Its events: `$pageview`,
`buy_click` with `button` `hero` or `final`, and `faq_reached`. Add `?internal=1` to a test visit's URL to tag its
events `is_internal`.
