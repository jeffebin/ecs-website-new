# Emergency Care Solutions — Website

Static site. No build step, no framework, no dependencies beyond Google
Fonts for the browser and Node's standard library for the QA script.

Canonical production origin: **https://ecsemergency.com** (non-www, HTTPS).

## Design system (v2 — navy/gold, anchored on the commissioned hero image)

All color, spacing, and header-behavior tokens live in `styles.css`
`:root`. Canonical token names and the legacy aliases used throughout the
existing markup:

```css
--bg-primary:#0B1B2B;       /* main background */
--bg-secondary:#0D2233;     /* alternating section tone */
--bg-elevated:#10283B;      /* cards, modules, gateway panel */
--bg-deep:#071522;          /* darkest tier: header/footer/final CTA */
--text-primary:#F2EBDD;     /* ivory headings */
--text-secondary:#B6BDC5;   /* muted body copy */
--text-tertiary:#7C8894;    /* fine print, captions */
--accent-gold:#C5A06B;      /* buttons, rules, labels, links */
--accent-gold-soft:rgba(197,160,107,0.5);
--border-subtle:rgba(196,160,107,0.18);
--overlay-dark:rgba(7,21,34,0.68);
--focus-ring:#C5A06B;
--header-height:84px;       /* static fallback; JS keeps this accurate */
```

Every pre-existing selector (`.porcelain-bg`, `.white-bg`, `.ink-bg`,
`--ink`, `--graphite`, `--stone`, `--champagne`, etc.) now points at these
new values via alias variables, so the whole site — homepage, all 11
capability/profile/location pages, legal pages, 404, header, footer,
buttons, and the inquiry gateway — inherited the new palette from one
file change, with no HTML restructuring required.

Typography: display headings use Cormorant Garamond (falls back to
Instrument Serif), body/UI uses Inter — both loaded via Google Fonts.

The homepage hero uses `images/hero-anchor.jpg` (the commissioned brand
image) as a full-bleed background, right-aligned so the globe/network
motif stays visible, with a left-to-right gradient scrim so real,
accessible HTML text (not baked into the image) sits legibly over the
darkened left two-thirds. See `MOBILE-QA.md` for how this behaves on slow
connections.

## What's new in this pass

- **Physician identity published**, per explicit owner authorization: a
  full profile at `/clinical-leadership/jeffrey-mark-ebin-md/`, a
  restrained trust line + link in the homepage hero and a dedicated
  homepage section, a link from `/clinical-governance/`, and `Person`
  structured data. See `CONTENT-NEEDED.md` for what's still deliberately
  withheld (license numbers, DEA info, unconfirmed university
  affiliations, etc.).
- **New Houston page** at `/houston-private-medical-services/` — the one
  local landing page justified by a genuine, verified operating base (see
  `LOCAL-SEO-DECISION.md`).
- **Homepage restructured** into the requested flow: Hero → What We Do →
  Why Emergency Medicine Leadership → (existing) Introductory Statement →
  Core Capabilities → Clinical Framework → Deployment Environments → Team
  → Ecosystem Integration → Operating Model → Engagement Types →
  Clinical Governance → Clinical Leadership → Houston/Global positioning
  → Explore-by-Capability hub → Final CTA.
- **Mobile header-overlap bug fixed sitewide** — see `MOBILE-QA.md` for
  the full explanation, including why `position:fixed` + a JS-measured
  `--header-height` variable was chosen over `position:sticky`.
- **11 indexable pages now in `sitemap.xml`**: homepage, 9 capability
  pages, Clinical Leadership, Houston. Legal pages remain intentionally
  excluded and `noindex` — see `LEGAL-REVIEW-REQUIRED.md`.

## File structure

```
.
├── index.html                                    → homepage
├── private-medical-readiness/index.html          → capability page
├── family-office-medical-services/index.html     → capability page
├── executive-medical-protection/index.html       → capability page
├── physician-medical-escort/index.html           → capability page
├── private-aviation-medical-support/index.html   → capability page
├── yacht-maritime-medical-support/index.html      → capability page
├── private-estate-event-medical-coverage/index.html → capability page
├── medical-crisis-hospital-navigation/index.html → capability page
├── clinical-governance/index.html                → capability page
├── privacy.html, terms.html, medical-disclaimer.html → legal (noindex — drafts)
├── 404.html                                      → noindex
├── styles.css                                     → full design system
├── script.js                                       → nav, reveal, graphics, inquiry form
├── robots.txt · sitemap.xml
├── images/                                         → favicons, apple-touch-icon, OG placeholder
├── SEO-STRATEGY.md · SEARCH-ENGINE-SETUP.md · EDITORIAL-ROADMAP.md
├── AUTHORITY-PLAN.md · LOCAL-SEO-DECISION.md · CONTENT-NEEDED.md
├── LEGAL-REVIEW-REQUIRED.md · OG-IMAGE-BRIEF.md
├── seo-check.mjs
└── README.md
```

**Note on URL convention:** the 9 capability pages use a trailing-slash
directory convention (`/private-medical-readiness/`), matching the URL
scheme specified for them explicitly. The pre-existing legal pages
(`privacy.html`, `terms.html`, `medical-disclaimer.html`) keep their
original `.html` filenames rather than being restructured into
directories — renaming them would have meant either breaking whatever may
already link to the old paths or adding redirect rules outside the scope
of this pass, for pages that are currently noindexed anyway. This
inconsistency is deliberate, not an oversight; revisit it if/when those
pages come out of draft status.

## 1. Replace the Formspree endpoint

Still a placeholder in **every page's inquiry form** (14 files — homepage,
all 9 capability pages, and all 3 legal pages, since they all share the
same inquiry-panel markup):

```html
<form id="gateway-form" action="https://formspree.io/f/REPLACE_WITH_FORM_ID" method="POST">
```

1. Create a free account at [formspree.io](https://formspree.io).
2. Create a new form, copy its endpoint (`https://formspree.io/f/xxxxxxxx`).
3. Find-and-replace `REPLACE_WITH_FORM_ID` with your real ID across all 14
   HTML files.
4. In Formspree's dashboard, the visitor's own `Email` field submission is
   usable as Reply-To automatically for standard Formspree plans — confirm
   this is enabled if you want to reply directly from your inbox.
5. The honeypot field (`_gotcha`) is already in place and is recognized
   natively by Formspree — no extra configuration needed.
6. Test a real submission after deploying. Until the real ID is in place,
   `script.js` deliberately shows an honest "not yet connected" message
   instead of a fake success confirmation.
7. Run `node seo-check.mjs` after replacing the ID — it will confirm the
   `REPLACE_WITH_FORM_ID` placeholder warning clears.

## 2. Replace placeholder assets

- `images/og-cover.jpg` — see `OG-IMAGE-BRIEF.md` for exact specifications
  for the real replacement.
- `images/favicon.ico`, `favicon.svg`, `apple-touch-icon.png` — currently a
  generated monogram, not a designed mark.

## 3. Upload to GitHub

```bash
git init
git add .
git commit -m "SEO overhaul: 9 capability pages, corrected canonicals, noindexed drafts"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

If this repo already exists on GitHub, skip `git init`/`remote add` and
instead:

```bash
git add .
git commit -m "SEO overhaul: 9 capability pages, corrected canonicals, noindexed drafts"
git push
```

## 4. Cloudflare redeployment

This repository is a flat static site (HTML/CSS/JS + images), suitable for
either Cloudflare Pages or a Wrangler-deployed Worker serving static
assets. Two supported paths, use whichever matches your current setup:

**If currently on Cloudflare Pages (Git-connected):** pushing to `main`
redeploys automatically. No settings need to change — Framework preset
`None`, build command blank, build output directory `/`.

**If currently on Cloudflare Workers via Wrangler** (the brief referenced
a command like `npx wrangler deploy --assets ./ecs-site-ready --name
ecs-website`): confirm your `wrangler.toml` (or `wrangler.jsonc`)
`--assets` path points at this repository's root (or wherever you copy
these files to match your existing `ecs-site-ready` directory name), then
redeploy with the same command you've been using, e.g.:

```bash
npx wrangler deploy --assets ./ecs-site-ready --name ecs-website
```

This update did not introduce any new build step, dependency, or
directory-name change that would require touching `wrangler.toml` — copy
the files from this repository into whatever directory your existing
`--assets` flag points to, preserving the new subdirectory structure for
the 9 capability pages (each needs its own folder with an `index.html`
inside, exactly as laid out above).

## 5. Exact redirect instructions: www and workers.dev

The preferred public origin is `https://ecsemergency.com` (non-www). Two
things need to redirect into it:

### A. `www.ecsemergency.com` → `ecsemergency.com`

In the Cloudflare dashboard, with the domain's DNS on Cloudflare:

1. **Rules** → **Redirect Rules** → **Create rule**.
2. Name it e.g. "www to apex redirect."
3. **When incoming requests match:** Hostname equals `www.ecsemergency.com`.
4. **Then:** Dynamic redirect, target URL expression:
   `concat("https://ecsemergency.com", http.request.uri.path)`
   Status code: `301`.
5. Deploy. Also ensure a DNS record exists for `www` (CNAME to the apex,
   proxied through Cloudflare/orange-clouded) so the redirect rule has a
   hostname to match in the first place.

### B. `http://` → `https://`

If the domain is proxied through Cloudflare (orange-clouded), this is
usually a one-toggle setting: **SSL/TLS** → **Edge Certificates** →
**Always Use HTTPS** → On. This handles both the apex and www variants
redirecting from http to https before the www→apex rule above applies.

### C. `workers.dev` / `pages.dev` preview hostname

Pick one, depending on which deployment path you're using:

- **If using Cloudflare Pages:** the auto-generated
  `<project>.pages.dev` hostname cannot be fully disabled, but you can
  prevent it from competing in search by adding a `_headers` file at the
  repository root with:

  ```
  https://:project.pages.dev/*
    X-Robots-Tag: noindex
  ```

  (Replace `:project` with your actual Pages project name, or use the
  wildcard-safe form Cloudflare's `_headers` syntax supports for your
  specific project — check current Cloudflare Pages `_headers`
  documentation, since exact syntax has changed over time.) The custom
  domain (`ecsemergency.com`) continues to serve normally without this
  header.

- **If using a Worker with a `workers.dev` route:** in the Cloudflare
  dashboard, **Workers & Pages** → your Worker → **Settings** →
  **Domains & Routes**, disable the `workers.dev` route entirely if you
  have a custom domain route configured and don't need the `workers.dev`
  URL for anything (testing, etc.). If you still want it reachable for
  internal testing but not indexed, you cannot easily add response headers
  conditionally on a plain static-assets Worker without additional Worker
  script logic — disabling the route is the simpler, safer option.

Verify after deployment: `curl -I https://<your-preview-hostname>/` and
confirm either a 404/disabled response, or an `X-Robots-Tag: noindex`
header if you chose to keep it reachable.

## Final prelaunch checklist

- [ ] Formspree endpoint replaced in all 14 HTML files (see §1)
- [ ] `node seo-check.mjs` run with zero HIGH-severity issues
- [ ] Real OG image in place, matching `OG-IMAGE-BRIEF.md`
- [ ] Real favicon/logo files in place
- [ ] Physician/staffing/partner claims reviewed against `CONTENT-NEEDED.md`
- [ ] Legal pages reviewed by actual counsel; once cleared, remove their
      `noindex` tags, remove them from `robots.txt`'s `Disallow` list, and
      add them back into `sitemap.xml` (see `LEGAL-REVIEW-REQUIRED.md`)
- [ ] `www` → apex redirect rule live and tested
- [ ] `http` → `https` always-on and tested
- [ ] `workers.dev`/`pages.dev` preview hostname noindexed or disabled
- [ ] Google Search Console and Bing Webmaster Tools set up per
      `SEARCH-ENGINE-SETUP.md`
- [ ] Test the inquiry form end-to-end on the live domain
- [ ] Keyboard-only and screen-reader spot checks on header, mobile menu,
      and inquiry gateway
- [ ] Resize 320px–1920px — no horizontal scroll
- [ ] `prefers-reduced-motion` respected
- [ ] No console errors on any of the 14 pages

- [ ] Deployment source: Cloudflare Workers.
