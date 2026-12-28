# Lightning Auto Service responsive audit

Implemented locally; nothing has been deployed.

## Pages reviewed

All 25 HTML documents were rendered and checked at every viewport in the test matrix:

`index.html`, `about.html`, `aaron.html`, `chris.html`, `john.html`, `services.html`, `locations.html`, `partner.html`, `careers.html`, `education.html`, `adasguidebook.html`, `commonadas.html`, `using-revv.html`, `resources.html`, `blog.html`, `schedule.html`, `service.html`, `insurance.html`, `inspection.html`, `feedback.html`, `tshirts.html`, `video.html`, `privacy.html`, `terms.html`, `accessibility.html`.

The QA router serves `/`, extensionless page routes, and `.html` documents from the same source files. Internal destinations and fragment IDs were checked against the repository. The legacy `service.html` document was included even though production redirects it to scheduling.

## Changes implemented

| Area | Finding and implementation |
| --- | --- |
| Shared layout | Added consistent border-box sizing, shrinkable content containers, and wrapping for long text. Fixed actual overflowing content without adding global overflow hiding. |
| Navigation | Unified the compact-menu breakpoint at 1200px. Kept the existing expanded layout on laptop and desktop widths. Added separate 44px submenu buttons so touch and keyboard users can open submenus while parent links retain their original destinations. |
| Menu behavior | Added close-on-selection, outside-click dismissal, Escape dismissal, focus restoration, and cleanup when switching between compact and expanded layouts. Closed submenu contents are inert. Hover still opens desktop submenus on devices with a fine pointer. |
| Homepage scheduler | Removed the embedded scheduler container's fixed 320px minimum width so its host container fits small phones. Third-party iframe internals remain controlled by Calendly. |
| Homepage testimonials | Prevented controls and pagination dots from overflowing narrow cards. Re-measure slide height after font loading and card resizing. Kept the primary page H1 and changed the testimonial heading to H2 without changing its text or visual class. |
| Homepage cards | Allowed service cards to shrink correctly and scaled their titles on phones. Reduced media-card side padding and adjusted media title scaling to avoid compressed, broken words. |
| Carrier list | Allowed names and badges to wrap inside their own cells rather than overlap adjacent carriers. |
| Locations | Replaced the stacked grid's automatic minimum track width with a shrinkable track; location images no longer force a 349px card beyond a 320px viewport. |
| Services | Made the desktop OEM list columns shrinkable so long brand names cannot force the panel beyond intermediate viewport widths. |
| Forms | Kept fields within their containers, enforced a minimum 16px input font size, and enlarged radio/checkbox label targets. Existing email, phone, number, date, upload fields, validation constraints, endpoints, methods, and encodings were retained. |
| Instagram | Overrode the embed's 326px minimum width so its host element fits small phones. |
| Footer | Enlarged footer navigation/social hit areas and fixed the legacy scheduling page's box-model overflow. All links and text remain present. |
| Media and loading | Added intrinsic width/height attributes using the original image dimensions. Removed lazy loading from navbar logos. Images and logo files were not modified. |
| Contrast | Used existing brand black/near-black text on teal controls and topbars; retained the teal surfaces and brand palette. Existing focus indicators and reduced-motion behavior remain in place. |

The homepage banner retains its original image, black background, maximum 350px image height, fade-in, and normal scrolling behavior. Existing page copy, navigation destinations, assets, SEO metadata, JSON-LD, analytics, and integration URLs were preserved.

## Files modified in this audit

- `css/styles.css`
- `js/navigation.js`, `js/testimonials.js`, `js/bottom-anchor.js`
- The following 24 HTML files, principally to reserve image aspect ratios: `index.html`, `about.html`, `aaron.html`, `chris.html`, `john.html`, `services.html`, `locations.html`, `partner.html`, `careers.html`, `education.html`, `adasguidebook.html`, `commonadas.html`, `using-revv.html`, `resources.html`, `blog.html`, `schedule.html`, `insurance.html`, `inspection.html`, `feedback.html`, `tshirts.html`, `video.html`, `privacy.html`, `terms.html`, `accessibility.html`.
- Added `scripts/check-responsive.cjs` and `scripts/check-interactions.cjs`.
- Added this report and the three JSON evidence files in `docs/responsive-audit/`.

Earlier logo, color, heading, and banner edits in the working tree predate this audit and were retained. No asset files were rewritten. `service.html` was reviewed; its existing pending favicon edit comes from the earlier logo task.

## Browser and viewport results

Tested with local headless Google Chrome **159.0.8154.113** through Playwright. Final layout checks loaded the site's actual Google Fonts. External analytics and integrations were blocked during automated rendering to isolate the local site. PDF rendering and video playback were excluded from the automated harness.

**650 checks passed: 25 pages × 26 viewport sizes.** No document horizontal overflow beyond a 1px rounding tolerance, missing local resources, broken loaded images, or JavaScript page exceptions were reported.

| Purpose | Viewports |
| --- | --- |
| Requested widths | 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560px, each at 900px height |
| Landscape | 844 × 390px |
| Zoom-equivalent layout | 720 × 450px: the CSS viewport corresponding to a 1440 × 900 window at 200% zoom; native browser zoom controls were not exercised |
| Additional breakpoint checks | 520, 620, 820, 821, 900, 901, 980, 981, 1100, 1101, 1120, 1121, 1200, 1201px, each at 900px height |

Initial baseline checks identified overflow on the homepage, locations, legacy scheduling page, and shirt page. Additional boundary checks exposed cramped navigation and OEM columns, which were corrected. Baseline screenshots were captured for the homepage, services, locations, and insurance pages at mobile and desktop widths. Final mobile and desktop screenshots were captured for all 25 documents. Screenshot inspection informed the carrier and media-card refinements; this is not a pixel-perfect visual regression certification.

Final screenshots are available locally at `/private/tmp/las-responsive/review/`, named `<page>.html-390.png` and `<page>.html-1440.png`.

Detailed results: [viewport matrix](responsive-audit/viewports.json), [interaction checks](responsive-audit/interactions.json), [local link checks](responsive-audit/local-links.json).

## Interaction and accessibility checks

- All 24 navbars: mobile opening, closing after link selection, outside-click dismissal, Escape handling, focus return, expanded desktop layout, and submenu controls passed.
- All eight forms (`careers`, `education`, `feedback`, `inspection`, `insurance`, `partner`, `schedule`, `tshirts`): empty required fields rejected; populated fields validated; native submit events fired with submission intercepted locally. Upload controls received a synthetic test file. No submissions were delivered to Formspree.
- Native accordion toggling passed on `blog`, `commonadas`, and `resources`.
- Homepage testimonial pagination passed with reduced motion enabled.
- Tested form input font sizes were at least 16px. Checked teal-surface text uses black or the existing near-black.
- Static checks found no missing local linked files or anchor destinations.
- Compared page metadata, structured-data blocks, and form tags with the repository version: unchanged on all 25 pages.

Accessible button names, expanded states, controlled submenu IDs, keyboard focus, heading hierarchy, reduced-motion behavior, readable wrapping, and touch targets were improved. This audit does not certify full WCAG 2.2 AA conformance.

## Performance and build

Intrinsic image dimensions reserve space before loading; navbar logos load eagerly; carousel sizing responds to font loading. No assets were regenerated or recompressed and no production dependencies were added. No numerical CLS, Lighthouse score, or network-performance improvement is claimed.

- `npm run build`: **passed**, generating a sitemap with 28 URLs. Early attempts encountered a temporary BlogHandy DNS failure; the final build succeeded without changing the build implementation. The generated sitemap did not differ from the existing file.
- `node --check` passed for navigation, testimonials, bottom-anchor, and both QA scripts.
- `git diff --check`: passed.
- The original project defines no lint, type-check, or test scripts beyond its sitemap build.

## Repeatable checks

Use an existing Playwright installation and Chrome executable; these optional QA scripts do not add application dependencies. Run from the repository root:

```sh
PLAYWRIGHT_MODULE=/path/to/playwright CHROME_PATH=/path/to/chrome node scripts/check-responsive.cjs
PLAYWRIGHT_MODULE=/path/to/playwright CHROME_PATH=/path/to/chrome node scripts/check-interactions.cjs
```

`AUDIT_OUTPUT` optionally sets the output directory. By default, results are written to the operating system's temporary directory under `las-responsive-review`.

## Remaining manual review

- Safari, Firefox, Edge, physical iOS/Android devices, and native 200% browser zoom have not been tested. Chromium touch emulation and a zoom-equivalent CSS viewport were used.
- Confirm live Calendly rendering/booking, Instagram rendering, YouTube/video playback, PDF display/download, external destinations, and real Formspree delivery in the normal browser. These external services were intentionally excluded from local automated submissions and rendering.
- Full screen-reader testing, text-over-image contrast evaluation, and a complete WCAG conformance audit remain manual checks.
- Review the final screenshots and approve the changes before deployment. No deployment has been performed.
