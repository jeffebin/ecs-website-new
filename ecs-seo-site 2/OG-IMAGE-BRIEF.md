# Open Graph Image Brief

## Current state

`images/og-cover.jpg` is a plain placeholder — text on a porcelain
background reading "EMERGENCY CARE SOLUTIONS" and "PLACEHOLDER OG IMAGE —
REPLACE BEFORE LAUNCH." It is visibly, deliberately not production
quality, and all metadata across every page currently points to this file
so that nothing pretends the placeholder is final.

## Specification for the production replacement

- **Dimensions:** 1200 × 630px, JPG or PNG, under ~300KB if possible for
  fast social-preview loading.
- **File path:** replace `images/og-cover.jpg` directly (same filename) so
  no metadata needs to change, or update the `og:image` /
  `twitter:image` paths in all HTML `<head>` blocks if the filename
  changes.
- **Content:**
  - Emergency Care Solutions wordmark, set in the site's serif display
    face (Instrument Serif in this prototype, or the licensed equivalent
    if one is adopted)
  - "Private Medical Readiness & Response" descriptor beneath the wordmark,
    smaller, in the site's sans-serif
  - Background: Deep Ink or Smoked Petrol (site's existing dark tokens —
    `#13191C` or `#173237`)
  - A restrained champagne (`#B99A69`) architectural network motif —
    fine lines and nodes, echoing the hero/ecosystem graphics already used
    on the site, not a literal map or dashboard
  - Strong contrast between text and background so the wordmark reads
    clearly at thumbnail size in a social feed
- **Explicitly avoid:**
  - Stock medical imagery of any kind
  - Any patient photograph
  - Ambulances, helicopters, or other literal emergency-vehicle imagery
  - ECG/heartbeat-line graphics
  - Any identifiable individual's face

## Where this image is referenced

Every page's `<head>` currently points to
`https://ecsemergency.com/images/og-cover.jpg` via `og:image` and
`twitter:image`. Once a real image is in place at that path, no further
code changes are needed — confirm the reference resolves correctly using
Facebook's Sharing Debugger and Twitter's Card Validator after deployment.
