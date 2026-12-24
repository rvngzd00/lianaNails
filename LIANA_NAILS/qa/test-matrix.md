# LIANA NAILS · 18 December 2026

[Visual QA and screenshots](../VISUAL_REFINEMENT_REPORT.md) · [Matrix](atelier/results.json) · [Flows](atelier/flows.log) · [Inspection](atelier/inspection.log) · [Contrast and materials](atelier/pixel-audit.json) · [Smoke](atelier/smoke.json)

All 36 Chromium layouts, six Chromium flows, one mobile WebKit flow, and four extra five-nail and swipe runs passed. The updated tests write to `qa/atelier/`. The reproduction commands below apply to this version. The next section preserves the previous build's historical results.

## Historical browser evidence · 16 December 2026

React 18.3.1 production build served on loopback with Vite 6.4.1. Node 22.23.2 and npm 10.9.8. The earlier React 16 files and failed npm logs are historical.

[Install log](npm-install.log) · [Baseline build](build-before.log) · [Final build](npm-build.log) · [Raw test results](refined/results.json) · [Pixel samples](refined/pixel-audit.json) · [Smoke tests](smoke.json)

## Baseline and final framing

The original [desktop](screenshots/before-1440.png) and [phone](screenshots/before-390.png) captures showed a hard edge between the panels, limited nail clearance and repeated hand imagery. The final responsive composition uses a single photographic scene with a separate mobile crop and no hover enlargement. The tablet crop and Russian line spacing were corrected after review.

| Chromium 160 · width in CSS pixels | LV | EN | RU |
|---|---|---|---|
| 320 | [Pass](refined/lv-320-hero.png) | [Pass](refined/en-320-hero.png) | [Pass](refined/ru-320-hero.png) |
| 360 | Pass | Pass | Pass |
| 375 | Pass | Pass | Pass |
| 390 | [Pass](refined/lv-390-hero.png) | [Pass](refined/en-390-hero.png) | [Pass](refined/ru-390-hero.png) |
| 414 | Pass | Pass | Pass |
| 480 | Pass | Pass | Pass |
| 768 | Pass | Pass | Pass |
| 820 | [Pass](refined/lv-820-hero.png) | [Pass](refined/en-820-hero.png) | [Pass](refined/ru-820-hero.png) |
| 1024 | Pass | Pass | Pass |
| 1280 | Pass | Pass | Pass |
| 1440 | [Pass](refined/lv-1440-hero.png) | [Pass](refined/en-1440-hero.png) | [Pass](refined/ru-1440-hero.png) |
| 1920 | Pass | Pass | Pass |

Each combination checked document overflow, five visible nail paths, matching photo/SVG and comparison bounds, local image decoding, internal anchors, sticky header, reduced motion, navigation, touch swatch, keyboard range, modal fit and Escape, blank form errors and footer access. Intentional clipping inside comparison windows is excluded from internal overflow detection. Zero layout registration error in CSS pixels measures matching layer boxes. Nail contours were reviewed visually and remain approximations.

## Interaction evidence

Full flows passed in Chromium at 1440 and 390 for LV, EN and RU, plus Playwright WebKit 27.2 at 390 in EN. See [flow log](flows.log). The [77 PNGs](refined/) include the following states.

| State | Desktop | Phone |
|---|---|---|
| Services | [LV](refined/chromium-lv-1440-services.png) | [LV](refined/chromium-lv-390-services.png) |
| Light | [LV](refined/chromium-lv-1440-light.png) | [EN](refined/chromium-en-390-light.png) |
| Dark | [EN](refined/chromium-en-1440-dark.png) | [RU](refined/chromium-ru-390-dark.png) |
| Matte | [RU](refined/chromium-ru-1440-matte.png) | [LV](refined/chromium-lv-390-matte.png) |
| Mixed French and floral | [LV](refined/chromium-lv-1440-mixed.png) | [EN](refined/chromium-en-390-mixed.png) |
| Comparison | [RU](refined/chromium-ru-1440-compare.png) | [LV](refined/chromium-lv-390-compare.png) |
| Gallery | [LV](refined/chromium-lv-1440-gallery.png) | [RU](refined/chromium-ru-390-gallery.png) |
| Zoom | [EN](refined/chromium-en-1440-zoom.png) | [EN](refined/chromium-en-390-zoom.png) |
| Lashes | [EN](refined/chromium-en-1440-lashes.png) | [LV](refined/chromium-lv-390-lashes.png) |
| Inline errors | [LV](refined/chromium-lv-1440-invalid.png) | [RU](refined/chromium-ru-390-invalid.png) |
| Local review | [LV](refined/chromium-lv-1440-review.png) | [EN](refined/chromium-en-390-review.png) |

- Tested individual and global colors, finishes, pattern clipping structure, reset, drag and keyboard comparisons, zoom/pan, filter combinations, empty results, save/remove, reload, focus loop and return, exact photo selection and transfer. Chromium mobile used emulated touch taps and touch drags. WebKit used emulated taps and pointer drag.
- Invalid dates, elapsed Riga time, punctuation-only phones and malformed email were rejected. Both phone and email entered local review. Chromium simulated both clipboard outcomes to avoid overwriting the system clipboard. No request left the local origin, no POST occurred and no contact persisted. The [Skaists URL](link-check.log) returned HTTP 200 in a separate reachability check. Calls, directions and live booking were not initiated.
- All three LV axe-core samples passed with zero automated violations against the selected WCAG 2.0 and 2.1 A/AA tags. Samples covered review on desktop and phone plus the phone dialog. Image backgrounds require manual contrast review. After a tablet adjustment, all 24 sampled hero combinations passed the pixel check. Minimum small-text sample was 5.51 to 1. Sampled dark polish retained a bright reflection and all five light nail samples were brighter. See [dark](refined/detail-dark.png), [light](refined/detail-light.png) and [French](refined/detail-french.png).
- Default motion, all local images, navigation and transfer were smoke-tested on dev, production and a single offline file load. An injected 1.5-second hero delay left the heading visible. An injected gallery 404 exposed alternative text and left other images and the form usable. No missing assets in the regular runs.
- The installed Firefox Nightly build exited with “Could not find profile folder” before navigation, including with an explicit temporary profile. Physical devices, Safari on iOS, screen readers, native-speaker review and a complete accessibility audit remain unverified. No lint or test script was provided in package.json. No owner authorization or real service schedule was available.

## Reproduce the current build locally

The QA tools were installed separately from the app. From the project root, run the two servers in separate terminals.

```sh
npm install --no-audit --no-fund
npm run build
python3 preview/make_standalone.py
npm run dev -- --port 5174
# In another terminal
npm run preview -- --host 127.0.0.1 --port 4176
```

With a compatible Node 22 installation, run the checks in this order. They replace the current QA captures and JSON.

```sh
QA_TOOLS="$(mktemp -d)"
npm install --prefix "$QA_TOOLS" playwright@1.66.0 @axe-core/playwright@4.14.1 sharp@0.35.6
"$QA_TOOLS/node_modules/.bin/playwright" install chromium webkit
export NODE_PATH="$QA_TOOLS/node_modules"
node qa/matrix.cjs
node qa/flows.cjs
node qa/pixels.cjs
DEV_URL=http://127.0.0.1:5174 node qa/smoke.cjs
node qa/inspection.cjs
```
