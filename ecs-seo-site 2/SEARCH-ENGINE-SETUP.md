# Search Engine Setup — Owner Instructions

These steps require access to your Cloudflare account, domain registrar/DNS,
and Google/Microsoft accounts. Nothing here has been completed on your
behalf — this is a checklist for you (or whoever holds those credentials)
to execute after deployment.

## Google Search Console

1. Go to [search.google.com/search-console](https://search.google.com/search-console).
2. Add a property using the **Domain** property type (not "URL prefix") for
   `ecsemergency.com` — a Domain property covers all subdomains and
   protocols (http/https/www/non-www) in one property.
3. Google will give you a DNS TXT record to add. In the Cloudflare
   dashboard: **DNS** → **Records** → **Add record** → type `TXT`, name
   `@`, value the string Google provides. Save, then return to Search
   Console and click **Verify**.
4. Once verified, go to **Sitemaps** in the left nav and submit:
   `https://ecsemergency.com/sitemap.xml`
5. Use **URL Inspection** on the homepage and each of the 9 capability
   pages individually; if a page shows "URL is not on Google," click
   **Request Indexing** for it.
6. Ongoing: check **Indexing → Pages** periodically for pages Google
   excluded and why. Check **Settings → Ownership verification** stays
   valid. Check the **Performance** report for which queries are actually
   bringing impressions/clicks — this is where real keyword data will
   start to exist, which this repository intentionally does not fabricate.
7. Specifically watch for: any `ecshouston.com` URLs still appearing in the
   index (old domain), and any `*.pages.dev` or `*.workers.dev` preview
   URLs being indexed instead of, or alongside, `ecsemergency.com` pages.
   If either appears, revisit the redirect instructions in `README.md`.

## Bing Webmaster Tools

1. Go to [www.bing.com/webmasters](https://www.bing.com/webmasters).
2. Bing offers a direct **import from Google Search Console** option —
   use it if available; it will pull in your verified property and sitemap
   automatically. Otherwise, verify manually via a DNS TXT or CNAME record
   the same way as Google.
3. Confirm `https://ecsemergency.com/sitemap.xml` is listed under
   **Sitemaps**; submit it manually if the import didn't carry it over.
4. Use **URL Inspection** to check indexing status of the homepage and
   capability pages.
5. Ongoing: Bing's **Search Performance** report and **Crawl Control**
   settings — crawl control is worth setting to a conservative rate given
   this is a low-page-count site with no need for aggressive crawling.

## Analytics recommendation

Use a privacy-conscious, cookieless analytics tool — Cloudflare Web
Analytics (free, already available if the site is proxied through
Cloudflare) or Plausible/Fathom if you want a dedicated tool. Avoid
anything that requires a cookie-consent banner for basic pageview counting,
since that adds friction for exactly the low-volume, high-intent visitor
this site is built for.

**Do not** configure analytics to capture:
- Inquiry form message content
- Any field from the confidential-inquiry gateway
- Medical details, diagnoses, or symptoms (none should ever be submitted
  through the form in the first place — see the in-form warning)

Do not pass any form field value into an analytics event name, URL
parameter, or custom dimension. Track that the form was opened and
submitted (a boolean event) if you want funnel visibility — never the
contents.
