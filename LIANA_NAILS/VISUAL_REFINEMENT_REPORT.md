# LIANA NAILS · visual refinement
18 December 2026 · Private React 18 demo

[Full desktop page](qa/atelier/1440-homepage.png) · [Full mobile page](qa/atelier/390-homepage.png) · [Offline preview](preview/standalone.html) · [Browser data](qa/atelier/results.json)

## Initial visual audit

Before editing, I launched the existing Vite site in Chromium and inspected the landing page at 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 390 × 844 and 360 × 800. The [baseline folder](qa/atelier/before/) includes all six hero sizes plus section and mobile navigation captures.

| Finding | Change |
| --- | --- |
| The ivory navigation interrupted the satin photograph. Small, similarly weighted text competed with the title. | Integrated the wordmark, language switcher and outlined appointment action into the image. Navigation becomes opaque on scroll. |
| The services, gallery and designer introduced each section with a similar stack of text. Repeated outlined controls flattened their hierarchy. | Gave services a numbered index, the atelier an edge-aligned photograph, and the gallery an alternating pair of large and small images. |
| The original photographs had useful focal points and coherent lighting. The polish replaced lighting detail with repeated highlights. | Retained the existing eight photographs. Adapted the five masks and extracted light from the hand itself. |
| The fifth finger wrapped at 360 px. Finish and artwork controls could be several scrolls from the nails. The comparison repeated the hand below the editor. | Kept finger controls on one line. The photo stays in view during editing on portrait phones and tablets. Short screens use normal scrolling. Comparison now operates on the main image. |
| The old gallery gave every photograph equal size. The viewer required returning to the grid between images. | Added numbering, filtered navigation, swipe, keyboard stepping and tap-to-inspect. |
| Generic beige fields, an empty design placeholder and a large unused left column made the request feel disconnected. | Replaced the empty box with a link to the atelier. A real selection creates a removable preview, including the individual nail choices. A lacquer still life balances the form. |

## Typography and visual identity

The [type comparison](qa/atelier/type-study.png) places Cormorant Garamond, Old Standard TT, Playfair Display and Cormorant beside the brand, Latvian headline and Cyrillic copy. It also compares Manrope and Onest for controls. I chose Old Standard TT for its tall forms, fine strokes and expressive italic. Onest keeps smaller captions and control labels legible at medium weights. The original Cormorant Garamond and Manrope files are archived with their licenses.

Only regular and italic Old Standard TT 400 and variable Onest normal ship, each in Latin, extended Latin and Cyrillic. All are self-hosted under SIL OFL 1.1. Chromium reported the expected custom face for every character of a 140-character sample in each style, including Latvian capitals, the full Russian alphabet and Ё/ё. See [font and touch checks](qa/atelier/inspection.log).

The [design tokens](design-pack/design-tokens.json) separate the dark merlot canvas, rose accents, ivory reading surfaces and blush request section. CSS handles the hero reveal, menu opening, nail inspection, polish transitions, modal changes and request feedback. Reduced motion removes transitions, animation and smooth scrolling. No animation library or rendering engine was added.

## Completed interactions

- **Atelier.** Tap a nail or its numbered control to bring it into a 3.25× close-up. The photo and masks transform together. A local canvas samples the source once for separate shadow and reflection maps, with falloff measured across each nail contour. SVG clips the color, tips and artwork. Matte suppresses the bright reflection. The eight shades, three finishes, plain polish and three motifs persist across reloads. Color can vary per nail. Finish and art apply to the set.
- **Comparison.** The same photo appears on both sides. A draggable boundary and keyboard range reveal the original and digital versions. The existing lash styles, volume, zoom and consultation transfer remain available.
- **Gallery.** Four generated ideas remain identified as concepts. Filters and local favorites survive opening the viewer. Tap or use the slider to zoom up to 4×. Drag or use arrow keys to pan. At normal scale, use the arrows or swipe to move through filtered works. Escape restores the opener. The displayed work transfers to the request.
- **Request.** Service, optional specialist, Riga date and optional time appear before contact details and notes. The native service control displays long translations on multiple lines. Inline validation focuses the first problem. Review presents labeled rows and an explicit copy action. Changing form values invalidates the review. The form stays in normal document flow. No availability, transmission or confirmation is implied.
- **Images.** The built-in OpenAI imagegen tool supplied [the new lacquer study](public/assets/drop.webp). The [prompt](asset-management/generated-concepts.md) and [manifest](asset-management/asset-manifest.json) record its origin and use. All nine photographs are generated illustrations. No customer work or artist attribution was added.

## Verification and corrections

| Check | Result |
| --- | --- |
| [Install](qa/atelier/install.log), [production build](qa/atelier/build.log) and offline regeneration | Passed. React, Vite, JavaScript and CSS retained. No project dependency added. |
| [Layout matrix](qa/atelier/results.json) | All 36 Chromium combinations passed at 320, 360, 375, 390, 414, 480, 768, 820, 1024, 1280, 1440 and 1920 px across LV, EN and RU. No horizontal overflow, failed image decode, broken internal anchor, reported runtime error or measured layer-box mismatch. |
| [Interaction runs](qa/atelier/flows.log) | Six Chromium runs at 1440 and 390 in all three languages and one Playwright WebKit run at 390 in English passed. Covered state persistence, swatches, artwork, compare drag and keyboard, gallery filters and empty state, focus loop and return, transfers, validation and local review. Chromium simulated both clipboard outcomes. |
| [Additional checks](qa/atelier/inspection.log) | At 1440, 768, 390 and 360, tapped all five nails, checked zoom framing and individual colors, switched language with a mixed design attached, changed to an incompatible service, swiped gallery and tested keyboard zoom. |
| [Pixel samples](qa/atelier/pixel-audit.json) | 24 hero and header size/language samples passed contrast thresholds. The lowest small-text sample was 6.42 to 1. Five light samples were brighter than their dark equivalents. The dark glossy highlight was brighter than its matte counterpart. |
| [Smoke checks](qa/atelier/smoke.json) | Development, local production and single-file preview passed with ordinary motion. A delayed hero and an intentionally missing gallery image left navigation and requests usable. No external submission occurred. |
| Accessibility | Three LV axe-core samples returned zero violations for the selected WCAG 2.0 and 2.1 A/AA tags. Review on desktop and phone, plus the phone viewer, were sampled. |

Screenshot and interaction review led to adjustments to the service crop, headline tracking, Russian title width, low-contrast atelier hint, mobile viewer range width, finger accessible names, pale polish shading, long service labels and alignment of errors beneath paired fields. A further breakpoint sweep exposed the tablet hand scrolling away during pattern selection. The revised [tablet composition](qa/atelier/768-pattern.png) keeps the active hand and controls in view. The final runs above include these corrections. See the [test matrix](qa/test-matrix.md) for reproduction.

## Browser screenshots

| State | Desktop | Phone |
| --- | --- | --- |
| Original | [Hero](qa/atelier/before/1440-hero.png) · [Atelier](qa/atelier/before/1440-designer.png) · [Request](qa/atelier/before/1440-appointment.png) | [Hero](qa/atelier/before/390-hero.png) · [Menu](qa/atelier/before/390-menu.png) |
| Campaign | [LV](qa/atelier/lv-1440-hero.png) · [EN](qa/atelier/en-1440-hero.png) · [RU](qa/atelier/ru-1440-hero.png) | [LV](qa/atelier/lv-390-hero.png) · [EN](qa/atelier/en-390-hero.png) · [RU](qa/atelier/ru-390-hero.png) · [Menu](qa/atelier/390-menu.png) |
| Atelier | [Initial](qa/atelier/1440-designer.png) · [Close-up](qa/atelier/chromium-en-1440-inspect.png) · [Mixed](qa/atelier/chromium-ru-1440-mixed.png) | [Initial](qa/atelier/390-designer.png) · [Thumb](qa/atelier/390-thumb.png) · [Mixed](qa/atelier/chromium-lv-390-mixed.png) |
| Comparison | [Nails](qa/atelier/chromium-lv-1440-compare.png) · [Lashes](qa/atelier/chromium-en-1440-lashes.png) | [Nails](qa/atelier/chromium-ru-390-compare.png) · [Lashes](qa/atelier/chromium-lv-390-lashes.png) |
| Gallery | [Layout](qa/atelier/chromium-lv-1440-gallery.png) · [Zoom](qa/atelier/chromium-en-1440-zoom.png) | [Viewer](qa/atelier/390-viewer.png) · [Zoom](qa/atelier/chromium-ru-390-zoom.png) |
| Request | [Form](qa/atelier/1440-appointment.png) · [Review](qa/atelier/chromium-en-1440-review.png) | [Form](qa/atelier/390-appointment.png) · [Validation](qa/atelier/chromium-lv-390-invalid.png) · [Review](qa/atelier/chromium-ru-390-review.png) |

## Limitations and unverified work

- The hand is an approximate color visualization with a fixed short oval shape. New shapes and lengths require same-pose source photos, an outline and tip for each nail, and fresh registration and material checks. Layer-box measurements alone cannot establish pixel-perfect contours or real-world color accuracy.
- [Firefox](qa/atelier/firefox.log) exited before navigation with a missing profile folder. Physical devices, Safari on iOS, assistive technology, native-speaker review and a full accessibility audit remain unverified. Native date and time widgets follow browser settings. No package lint or test script exists.
- The demo remains private and noindex. No public deployment, owner-approved portfolio, real matched before/after, confirmed staff, schedule, booking backend or client submission was added. The address conflict and current prices still require studio confirmation. See [listing evidence](research/business-research.md) and [outstanding assets](asset-management/missing-assets.md).
