# Homepage Integration Review — Radiant Hero and Product Shelf

* **Author:** Goldfish review panel (design, YAGNI, implementation readiness, comprehension, codebase accuracy)
* **Date:** 2026-12-10
* **Target:** `src/components/ui/radiant-hero.tsx`, `src/components/ui/skincare-product-shelf.tsx`, mounted in `src/app/(store)/page.tsx`
* **Verdict:** the page renders and type-checks, but it is a demo, not a storefront. Eight blockers, twelve majors. Do not change `site.url` until B1–B8 are resolved.

## Overview

Two components built outside this project were pasted into `src/components/ui` and mounted directly on the homepage in place of the two labelled slots. The hero is a full-screen video carousel with a canvas pixel-fade and one product card. The shelf is three rows of four SVG-drawn cosmetics with a fake bag and a full-screen product view.

Both files work in isolation. Together with this project's rules they introduce four things the foundation brief explicitly rejected: invented product data, USD prices, a third brand name, and external media with no budget. The brief, README and architecture doc still say these sections are deferred, so the repository now documents the opposite of what it serves.

## Analysis

### Blockers

**B1. Fabricated commerce content is rendered as real product data.**
`skincare-product-shelf.tsx:56-165` holds twelve invented products with real-looking INCI ingredient lists, ratings up to 4.9 and review counts up to 21,870; `:367` prints `SKASMAN` on every package; `:754-755` promise "Free, arrives in 2 to 3 days" and "Ready today at most stores". The hero repeats the same pattern: one review count (`"5.8k"`) on all three slides, two perfect ratings, a fake `$389 → $499` sale.

Several names are near-verbatim third-party products (Niacinamide 10% + Zinc 1%, Hyaluronic Acid 2% + B5, Glycolic Acid 7% Toning Solution, Glazing Milk), so this is copied catalogue copy with invented social proof attached. In India those are assertions of fact about efficacy, availability and popularity. The only thing keeping them out of search results is the placeholder-origin `noindex` rule, and the same `site.url` field flips that off at launch.

Fix: treat the twelve records as fixtures (`FIXTURE_PRODUCTS`, dev-only, file header saying "invented demo content"), drive the package wordmark from `config/site.ts`, and delete ratings, review counts, badges, the struck-through price and the delivery/pickup promises until they have a source.

**B2. The store is priced in dollars while the site is configured for INR, in three incompatible money shapes.**
`site.ts` says `currency: "INR"`; the hero writes `"$49.00"` as a string; the shelf takes `currency = "$"` and a bare `number` price; `lib/commerce/types.ts` defines branded paise and `formatINR` exists, tested, and is imported nowhere. The shelf also does pricing arithmetic in JSX: every size after the first costs 1.7× (`:602`, repeated at `:727`) and the sale price is rescaled by the same ratio (`:708`). Reorder the `sizes` array and the price changes silently.

Fix: one representation. Use `Money` and `formatINR`. If real variants do not exist yet, store a price per size instead of multiplying by an index.

**B3. The hero has no background, no poster and no fallback, so its white text sits on ivory whenever video is slow or blocked.**
The section (`radiant-hero.tsx:174-187`) has no background colour. Its only scrim is `bg-black/20` over the page's ivory body, and the headline, description, CTA and arrows are white at roughly 1.1:1 contrast until a cross-origin MP4 decodes. There is no poster and no `onError`, so a blocked CDN leaves an empty box and unreadable copy.

This also violates the media precondition the brief recorded: poster as LCP, `preload="none"`, save-data and reduced-motion respected, host allowlisted in `images.remotePatterns`. The code ships three `preload="auto"` videos plus six eager images from `cdn.21st.dev`, and `next.config.ts` has no `images` block.

One correction to the brief while we are here: a cross-origin video drawn to a canvas does **not** fail. It taints the canvas, and this file never reads pixels back. That was used to justify caution; it is not a technical blocker.

Fix: dark background token on the section, one self-hosted poster as the LCP, `preload="none"`, attach video only after the poster has painted and only when reduced motion and save-data are off. Record the measured byte budget in `docs/architecture.md`.

**B4. On phones the hero's product card has zero height, so its image and actions do not exist.**
`radiant-hero.tsx:209` gives the media column `w-30` and only grants an aspect ratio at `md:`. Every child is absolutely positioned, so below `md` the box is 120px wide and 0px tall. The hover image, badges and the Add to bag / Quick View / Save row are invisible; the action row is additionally `max-md:hidden` (`:241`). On touch, the hero's only commerce affordance is not rendered.

Fix: make `aspect-[0.8]` unconditional and keep the action row available on touch, or drop the product card from the mobile hero entirely and let the copy stand alone.

**B5. Every hero control either does nothing or goes nowhere.**
"Add to bag", "Quick View" and "Save for later" (`:241-265`) are buttons with no handlers. "Shop Now", both product names and the CTA destinations are `href="#"` (`:43, 52, 70, 79, 98, 107`), which scrolls to the top and adds a history entry. A control that looks live and does nothing is worse than no control.

Fix: delete the row until the cart exists, or wire it to the same action the shelf uses. Point links at real routes or render them as plain text. `config/site.ts` already notes the only safe destination today is `/`.

**B6. Nested `<main>` landmarks.**
`skincare-product-shelf.tsx:531` renders a `<main>` inside the layout's `<main id="main-content">` (`(store)/layout.tsx:15`). Invalid HTML, a duplicate landmark, and the skip link now lands on a main that contains a second main.

Fix: `<div>` at `:531`. One word.

**B7. The product view claims to be a modal but is not.**
`skincare-product-shelf.tsx:642` sets `role="dialog" aria-modal="true"`. There is no focus trap, no `inert` on the page behind, no body scroll lock, and no focus restore: closing drops focus to `<body>`. Tab walks into the hero and header under an opaque backdrop. The bag button at `z-30` stays interactive above the `z-20` dialog and has no handler either.

Fix: use the installed Radix dialog primitive, or add a trap, `inert`, scroll lock and restore-to-trigger. Until then, do not claim `aria-modal`.

**B8. A second design system landed on the same page.**
The shelf carries 74 hex literals (`#f3f1ed`, `#111111`, `#6f6a64`, `#d9d4cd`, `#8f8982`, plus one per product), while the theme defines the same slots as tokens. `#f3f1ed` is not `--brand-ivory`, so the hero-to-shelf boundary shows a colour step. The hero headline uses `font-serif`, which overrides the site's Fraunces `h1` rule; the shelf's product `<h2>` inherits Fraunces, so a serif name sits inside an Inter, Apple-metric UI. Widths disagree too: hero content ~960px, shelf 1080px, `Container` 1152px, so the logo, the shelf and the headline sit on three vertical axes.

Fix: map the shelf's five repeated values to `background`, `foreground`, `muted-foreground`, `border`; use `font-heading` in the hero; put both sections on `Container` variants. Keep per-product colours as data, not as UI palette.

### Majors

1. **The docs now describe a page that does not exist.** `concepts_brief.md:21-22, 26, 135-139, 215-229, 292, 402`, `README.md:5-6, 76-77, 101`, and `docs/architecture.md:75, 98, 107` all say the hero and shelf are not integrated, that no product data ships, and that no component uses a hex. All four statements are false. Update them in the same change as the code, or the next engineer will rebuild what is already here.
2. **`motion` was added against a recorded decision, and the feature it exists for is loaded asynchronously.** `package.json` now has `"motion": "^15.0.2"` — the only caret in a pinned toolchain — while the brief rejected the component partly because it required `motion`. In 15.0.2, `motion/react` re-exports the **async** component: layout and drag code is fetched with `import()`. The package documentation says to call `preloadFeatures()` so the first layout change is not missed, and this component never does. The first shelf-to-product flight can render without the animation. Either call `preloadFeatures()` in an effect, import from `motion/react-sync`, or replace `layoutId` with a CSS cross-fade and drop the dependency.
3. **The hero is taller than the first screen and clipped.** `h-dvh min-h-170` under a 64px header with `py-25` and bottom-anchored content means the dot navigation and the bottom of the product card fall outside the fold at 360×640; `overflow-hidden` hides them. `h-dvh` also resizes as the mobile URL bar collapses, moving everything below it. Use a stable height (`min-h-svh` or `calc(100dvh-4rem)`) and responsive padding.
4. **The carousel fails the auto-update rule and the heading outline.** It advances every six seconds with no pause control; hover/focus is not a control, and touch has no hover (WCAG 2.2.2). It also renders three `<h1>` elements, one per slide, and its dots use `aria-current` instead of a tab pattern with `aria-controls`. Add a labelled pause/play button, one page-level `h1`, slide roles with "n of 3".
5. **Reduced motion is only partly honoured.** The timer and the canvas fade are gated. The videos still autoplay and loop, the shared-layout flight, the zoom, the accordion and the backdrop fade all still animate. `useReducedMotion` is otherwise unused. Set `MotionConfig reducedMotion="user"` and do not autoplay video under the preference.
6. **The bag is component state pretending to be a cart.** `bag` lives inside the shelf (`:487`), resets on reload or navigation, is never shown in `SiteHeader`, and the button sits `absolute` at the top of a ~1250px section, so it is off-screen when a product is opened from row two or three. The header comment says it updates "the bag in the header"; there is no header bag.
7. **The product view hides the product from assistive tech and blocks touch scrolling.** `ProductArt` is `aria-hidden` (`:374`), so the only exposed content in the visual column is "Drag to turn". The drag surface is a plain `div` with pointer handlers only, no role, no tab stop, no keyboard path, and `touch-none` on a 44vh element, so a swipe starting on the product cannot scroll the page. Give the surface an accessible name, arrow-key rotation, and `touch-pan-y`.
8. **Commerce data lives inside a client UI primitive.** A `"use client"` file in `components/ui` owns a 110-line catalogue and exports a `Product` type that collides with `lib/commerce/types.ts`. `docs/architecture.md` says primitives hold no domain knowledge and UI never owns commerce data. Move both sections to `(store)/_components` and the catalogue to `features/catalog` before the first product route exists.
9. **Twelve products are a hard limit and the shelf labels lie.** `rows` is three fixed slices (`:490`); a thirteenth product is dropped silently, and fewer than twelve produces empty shelves. The labels (`:534`) say "Treatments and fragrance" over a row with no fragrance and "Body and lips" over a row whose only fragrance is in it. Derive rows from data and labels from categories.
10. **The product drawing is the most expensive thing on the page.** Roughly 1,200 SVG nodes, twelve Gaussian blur filters, and two unused package kinds (`mist`, `stick`). The pixel fade allocates three full-resolution canvases per transition and issues ~500 draw calls per frame, on the devices this store is aimed at. The fade also owns the media elements, so its name hides that deleting it deletes the images.
11. **There are no product routes.** Fifteen products, zero URLs. Every product is local state in an overlay; the sitemap has one entry. That is the trigger `features/catalog` was waiting for.
12. **Smaller defects that will still be found by users.** The "Added to Bag" timer is never cleared, so two quick adds flip the label back early. The quantity Plus button is not disabled at its cap. A tap with 1px of drift rotates the product. The pack print always shows the first size, so choosing 100ml still draws "50 ml". `pageZoom` uses a 290 baseline while the art stands at 286. `toLocaleString()` formats review counts in the browser locale next to an en-IN price. The star rating's `aria-label` sits on a roleless `span`.

### Checked and not defects

Do not "fix" these: `motion`'s exports, `animate()` returning an object with `stop`, the bezier and spring options, `layoutId` across a fixed overlay inside a `LayoutGroup`, `style={{ x }}` on `motion.g`, the Lucide props, the path-based fill on the star SVG, every Tailwind 4 utility used (`duration-250`, `duration-350`, `min-h-170`, `w-30`, `bottom-6.5`, `md:gap-13`, `ring-3`, `group-aria-[current=true]/dot`), and the `cn` import from `@/lib/utils`. The autoplay timer is cleared correctly. `setSettled` is never called during render. `npm run lint` reports two `<img>` warnings and no errors; the suspension rule one reviewer expected did not fire on this config.

## Goals vs Non-Goals

**In scope for the integration**

* Both sections visible on the homepage, mounted from `(store)/page.tsx`.
* Interactions inside each component work in isolation: slider, hover swap, shelf-to-product transition, drag, Escape to close, Add to Bag counter.

**Out of scope, and still missing**

* Real product data, INR prices, carts, checkout, product routes, search.
* Authored brand identity. The page shows three names: the header's "Skincare", the hero's "LumaGlow", the packs' "SKASMAN".
* A media budget or self-hosted assets.
* Accessibility conformance for the carousel and the product overlay.

## Alternatives Weighed

| Option | Reason not taken / status |
| --- | --- |
| Keep both components verbatim, including fixed wordmark and bag | Rejected during integration: the fixed chrome overlaid the site header. Replaced with section-local positioning and dropped the duplicate wordmark. |
| Remove the wordmark and bag entirely | Rejected for now: the bag is the only feedback the Add to Bag flow has. Revisit when the cart moves to the header. |
| Port the components to theme tokens and `Money` now | Recommended by three lenses, deferred pending your decision. It is a larger edit but the cheapest moment to do it. |
| Fixture-gate the product data and keep the visuals | Keeps the demo useful in development without shipping claims. Smallest change that removes the legal exposure. |
| Delete both components and restore the labelled slots | The YAGNI lens's preference. Discards the work but deletes every blocker above. |
| Add `features/catalog` and real product routes now | Out of scope for this pass; the review only records it as the correct home for the data. |
| Keep `motion` for the shared-layout flight | Viable if pinned exactly and `preloadFeatures()` is called. Otherwise the first flight silently does not run. |
| Replace the pixel fade with a CSS cross-fade | Removes ~200 lines and three canvases, and the text layer already cross-fades in CSS. |

## Key Decisions & Staging for Next Steps

Decisions this review needs from you:

1. **Is the shelf demo content or a draft catalogue?** If it is a draft, it must be fixture-gated and stripped of claims before `site.url` changes. If it is a demo, it should not be on the homepage.
2. **Do we adopt `motion`, or drop it?** If adopted, pin the version and preload features. If not, the overlay becomes a CSS transition.
3. **Do we keep the shelf's own palette, or map it to tokens?** Keeping it means adding a second named palette to `globals.css` and recording that as a decision. Mapping it is the smaller long-term cost.

Ordered staging, cheapest first:

| Stage | Work | Unblocks |
| --- | --- | --- |
| 1 | `<main>` → `<div>`; delete dead hero controls and `#` links; fix the mobile card height; dark hero background + poster + `preload="none"` | B3, B4, B5, B6 |
| 2 | Focus trap, scroll lock, restore-to-trigger, `touch-pan-y`, keyboard rotation on the product view | B7, major 7 |
| 3 | Fixture-gate products, remove claims, brand wordmark from config, map shelf greys and type to tokens, adopt `Container` | B1, B8 |
| 4 | Money: `Money` + `formatINR`; price per size instead of 1.7× | B2 |
| 5 | Carousel a11y: pause button, one `h1`, slide roles; `MotionConfig reducedMotion="user"` | majors 4, 5 |
| 6 | Move sections to `(store)/_components`; plan `features/catalog` and `/products/[handle]` | majors 8, 11 |
| 7 | Update `concepts_brief.md`, `README.md`, `docs/architecture.md` | major 1 |

Nothing is persisted yet, so every stage is a plain revert until the cart gets storage. When that happens, version the stored schema so a rollback can discard it safely.
