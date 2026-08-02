# Legal Review Required

## Status of the three legal pages

`privacy.html`, `terms.html`, and `medical-disclaimer.html` each
explicitly state in their own visible text that they are placeholders
pending review by counsel. That language has been preserved, not removed,
in this update — it would be inaccurate to delete it without an actual
review having occurred.

To keep the site honest about this, all three pages now carry:

```html
<meta name="robots" content="noindex, follow">
```

and are additionally listed under `Disallow:` in `robots.txt`. They are
**not removed from the site** and remain reachable from the footer of
every page — they are simply excluded from search indexing until they
have been through actual review. This is a "do not let search engines
treat draft legal text as your reviewed policy" precaution, not a way of
hiding the pages from visitors.

They are also excluded from `sitemap.xml` for the same reason.

## What needs to happen before these pages can be indexed

1. Actual review by qualified healthcare-compliance and privacy counsel,
   licensed to advise on the jurisdiction(s) Emergency Care Solutions
   actually operates in.
2. Confirmation or revision of the specific claims already in the draft
   text — in particular:
   - The description of Formspree as the current data processor
     (`privacy.html`)
   - The scope-of-authority and no-guaranteed-outcomes language
     (`medical-disclaimer.html`)
   - The governing-law clause specifying Texas (`terms.html`) — confirm
     this is correct for the entity's actual state of formation/operation
3. Once reviewed and finalized, remove the "pending review" language from
   each page's visible text, remove the `noindex` meta tag, remove the
   corresponding `Disallow:` lines from `robots.txt`, and add the three
   URLs back into `sitemap.xml`.

## No legal assurances are made in this repository

Nothing in this codebase, its comments, or its documentation should be
read as legal advice or as a representation that the current legal-page
text is adequate, complete, or compliant with any specific jurisdiction's
requirements. That determination can only be made by qualified counsel
with access to the actual business's operations, licensure, and
jurisdictional footprint.
