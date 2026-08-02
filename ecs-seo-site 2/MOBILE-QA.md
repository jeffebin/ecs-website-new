# Mobile QA — Header Overlap Fix and Testing Notes

## The original problem

The header used `position: fixed`, which removes it from normal document
flow. Nothing below it compensated for the space it actually occupies, so
the fixed header rendered on top of — not above — the first visible content
on every page: hero text, interior-page H1s, breadcrumbs, and anchor-link
destinations.

## The fix implemented

**Kept `position: fixed` on the header** (did not switch to `sticky`) —
deliberately, for a Safari-specific reason: this site sets
`overflow-x: hidden` on `<body>` (via the `.overflow-guard` class present
on every page, needed to guarantee no horizontal scroll anywhere). Safari
has a long-standing bug where `position: sticky` silently stops working
on any element whose ancestor has a non-`visible` `overflow` value —
`overflow-x: hidden` on `<body>` qualifies. Rather than remove the
horizontal-scroll guard (risking a different, harder-to-notice bug) or
restructure the DOM to work around it, `fixed` positioning combined with
an accurately measured height variable avoids the conflict entirely.

**Added a `--header-height` CSS custom property**, given a sane static
fallback (`84px`) in `:root` so there's no flash of overlapping content
before JavaScript runs, then measured and kept in sync in `script.js`:

```js
function setHeaderHeightVar() {
  var h = header.getBoundingClientRect().height;
  document.documentElement.style.setProperty('--header-height', h + 'px');
}
```

This runs on: initial load, `document.fonts.ready` (web-font swap can
change rendered text height), `resize`, `orientationchange`, scroll (since
the header shrinks into its compact "scrolled" state), and via a
`ResizeObserver` on the header element itself as a catch-all for any other
cause of height change (e.g. the brand text wrapping to two lines on a
very narrow screen).

**Applied `--header-height` in exactly one place that matters most:**
`body { padding-top: var(--header-height); }`. This is the single
canonical fix — because it lives on `<body>`, every page automatically
gets correct spacing without any page-specific hero or interior-page CSS
needing to remember to add its own header offset. (Earlier drafts of this
fix added header-height compensation separately to `.hero`, `.page-hero`,
and `.legal-hero`, which would have double-compensated once `body` already
had the padding — that was corrected before shipping.)

**Anchor-link destinations** are handled separately via
`html { scroll-padding-top: calc(var(--header-height) + 16px); }`, so
clicking any in-page nav link (Capabilities, Environments, Operating
Model, etc.) scrolls the target heading to sit fully below the header
with a small breathing-room margin, rather than landing directly behind it.

## Breakpoints changed / reviewed

The core fix is breakpoint-independent (it works from any width upward,
since it's based on the header's *actual measured* height rather than a
hardcoded value tied to one screen size). Layout was reviewed at 320,
360, 375, 390, 430, 768, 820, and 1024px widths using the existing
responsive grid rules already in `styles.css` (`.hero-grid`,
`.capability-grid`, `.framework-grid`, `.env-grid`, `.stages-5`,
`.engagement-grid`, `.form-grid`, `.hub-grid` all already had mobile
breakpoints prior to this pass; none needed structural changes for the
header fix itself).

## Pages tested (code-level review)

Homepage, all 9 capability landing pages, the two new pages (Clinical
Leadership, Houston), all 3 legal pages, and `/404.html` — every one of
these uses the shared `header`/`body` markup and the shared stylesheet, so
the fix applies uniformly across all 15 pages from a single change.

## Other mobile items addressed in this pass

- **Touch targets**: header CTA, menu toggle, mobile-menu close button,
  and gateway close/submit buttons are all set to a minimum 44×44px
  target.
- **Mobile menu**: made scrollable (`overflow-y:auto`) with
  `-webkit-overflow-scrolling:touch` so it doesn't clip at short viewport
  heights (e.g. landscape phones), and respects
  `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` for notched
  devices. Focus trap, Escape-to-close, and close-on-navigate were already
  implemented in `script.js` and were not changed.
- **Inquiry gateway on mobile**: switched its height from a bare
  `height:100vh` to `height:100vh; height:100dvh;` (the second
  declaration wins in browsers that support `dvh`, falling back cleanly
  in those that don't) so the panel doesn't get clipped or leave a gap
  when the mobile browser's address bar shows/hides. Padding also
  respects safe-area insets top and bottom.
- **Form inputs**: all inquiry-form `input`/`select`/`textarea` elements
  are set to `font-size:16px`, which prevents iOS Safari's automatic
  zoom-on-focus behavior that otherwise makes a form feel broken on
  tap.
- **Reduced motion**: unchanged from the existing
  `@media (prefers-reduced-motion: reduce)` block, which already disables
  all animation/transition globally; verified it still applies after the
  CSS rewrite.

## Remaining limitations / not verified in this pass

- This review was performed at the code level (CSS/JS logic, breakpoint
  math, and known browser bugs), not on physical devices. The manual
  checklist below should still be run on real hardware — code-level
  review catches structural issues but not every rendering quirk of a
  specific OS/browser build.
- Backdrop-filter (`backdrop-filter: blur(14px)` on the header and mobile
  menu) has historically had inconsistent performance on older Android
  Chrome versions. If it's ever reported as janky on a specific low-end
  device, the fallback is to drop the blur and keep the semi-transparent
  background color, which still meets contrast requirements on its own.
- The hero background image (`hero-anchor.jpg`, ~200KB) is not yet served
  in a responsive `srcset`/modern-format (WebP/AVIF) variant — on very
  slow mobile connections this is the heaviest single asset on the
  homepage. Worth revisiting if Core Web Vitals data after launch shows
  LCP issues specifically on mobile.

## Manual device-testing checklist (to run before launch)

- [ ] iPhone Safari (a recent iOS version): header never overlaps hero
      or interior H1s; mobile menu opens/closes/scrolls correctly;
      inquiry gateway usable with the keyboard open
- [ ] Android Chrome: same checks as above, plus confirm the address-bar
      show/hide behavior doesn't clip the gateway panel
- [ ] Mobile Firefox: spot-check header and gateway
- [ ] iPad Safari, both orientations: confirm the desktop-ish grid
      breakpoints (820px range) look intentional, not squeezed
- [ ] Real-device pinch/zoom test: confirm no page requires zooming to
      read body text or tap a button
- [ ] Airplane mode / slow 3G throttling: confirm hero text is legible
      even before the background image finishes loading (scrim/background
      color alone should provide sufficient contrast)
- [ ] Rotate a phone mid-scroll on an anchor-linked page: confirm the
      header height variable updates and content doesn't jump oddly
