# Skincare Storefront — Foundation Brief

* **Author:** Project owner (working draft)
* **Date:** 2026-12-10
* **Status:** Reviewed by six lenses; scope resolved; foundation implemented.
  The hero and product shelf were integrated afterwards, against the media rules
  in finding 7 and the dependency rule in section I. That reversal and its open
  defects are recorded in `docs/designs/homepage-integration-review.md`; this
  brief still describes the foundation, not the integrated homepage.

## Overview

The directory `C:\TUF\project\Skincare - Copy` is empty. There is no project, no git
repository, no lockfile and no hidden configuration. This brief covers one pass only:
the frontend foundation for a premium skincare storefront aimed at customers in India,
priced in INR.

The foundation is Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui and a
token-driven layout shell. It is not a storefront yet. Product discovery, catalogue
pages, the hero, the product shelf, cart, checkout, accounts, payments, shipping and the
commerce backend are all out of scope.

Scope decisions already taken:

* Foundation only. The two supplied components (a hero carousel and a twelve-product
  shelf) are **not** integrated in this pass.
* The homepage renders a structural shell with labelled slots where the deferred
  sections will mount.
* Brand values are literal placeholders, not invented brand information.
* Commerce is represented as types plus an interface. No implementation, no fake data.
* Catalogue is one domain. Category pages are filtered product listings, so products,
  collections and categories live under `features/catalog`, not in separate folders.
* One Vitest test covers a money formatting utility.

## Analysis

The six lenses agreed on four points, disagreed on two, and produced one verified
toolchain correction that changes the build.

### 1. The toolchain pins as proposed are not all installable together

This is the only finding that blocks everything else, and it is now verified against the
registry rather than assumed.

| Package | Pinned | Verified constraint | Verdict |
| --- | --- | --- | --- |
| `next` | 16.5.1 | `engines.node >= 20.9.0`; React peer `^19.0.0` | Fine on Node 24.21 |
| `react`, `react-dom` | 19.3.1 | Both must match exactly | Pin both |
| `typescript` | 7.0.2 | `eslint-config-next@16.5.1` and `@typescript-eslint/parser@8.75.0` both declare `typescript >=4.8.4 <6.1.0` | **Reject 7.0.2. Use 6.0.3** |
| `eslint` | 10.16.0 | `eslint-config-next` peer `eslint >= 9.0.0`; `@typescript-eslint/parser` peer `^10.0.0` | Acceptable |
| `tailwindcss` | 4.3.5 | Needs a build loader; the official Next template uses `@tailwindcss/turbopack` via `next.config.ts` | Acceptable, no PostCSS file needed |
| `vitest` | 5.1.2 | `engines.node ^22.12 \|\| ^24` | Fine on Node 24.21 |
| `shadcn` CLI | 4.24.1 | `engines.node >= 20.18.1` | Fine |

TypeScript 7.0.2 is the registry `latest`, but the Next 16 ESLint config and the
TypeScript ESLint parser both cap the supported range below 6.1. Installing 7.0.2 would
put the project outside the declared support window of its own lint stack. TypeScript
6.0.3 is the highest version inside that window.

Two further mechanics were missing from the plan and are hard requirements:

* Tailwind 4 needs a loader in the build. The official Next 16 template wires it through
  `@tailwindcss/turbopack` and a `turbopack.rules` entry in `next.config.ts` instead of
  PostCSS, so this project has no `postcss.config.mjs`. Without that loader, `@import
  "tailwindcss"` and every `@theme` token produce nothing, silently.
* shadcn `components.json` aliases are import specifiers (`@/components/ui`,
  `@/lib/utils`), not filesystem paths. The filesystem location comes from the `@/*`
  path mapping in `tsconfig.json`.

### 2. Two colour systems would be established on day one

`shadcn init` writes semantic variables (`--background`, `--foreground`, `--primary`,
`--border`, `--ring`, `--radius`) in `:root` plus a `.dark` block, and maps them into
Tailwind through `@theme inline`. A separate `@theme` block declaring brand colours
creates a second vocabulary for the same slots, and `bg-primary/10` breaks when
`--primary` is not expressed in a colour space that supports relative colour syntax.

Resolution: one authority. The raw brand values live in `:root`; `@theme inline` maps
them to Tailwind once; components only use the mapped names. The `.dark` block is
deleted and `color-scheme: light` is set, because no dark palette has been designed.
The accent is a single muted sage; blush is not introduced as a second accent.

### 3. The proposed folder tree is mostly scaffolding with no consumer

Five of six feature folders, the `services/api`, `hooks`, `types` and `styles` siblings,
and `public/{images,icons,fonts}` have no code in this pass. Git does not track empty
directories, so the tree a contributor clones would not match the tree in the brief.
`public/fonts` also contradicts `next/font`, which self-hosts fonts and never reads
that folder. `public/icons` duplicates the `app/icon` file convention and
`lucide-react`.

Resolution: the target tree is documented in `docs/architecture.md` and created only
when a second file needs it. The tree serves as a placement rule, not a set of empty
folders.

The catalogue is also one domain, not two. On a skincare storefront a category page is
a product listing with facets (concern, skin type, ingredient), so separate `products`
and `categories` folders would produce two fetchers for one catalogue and two shapes
for the same record. `features/catalog` owns products, collections and categories;
routes may still differ (`/products/[handle]`, `/collections/[handle]`).

### 4. Header and footer in the root layout blocks the checkout shell

A storefront checkout must not render site navigation. If chrome lives in the root
layout, the only escape hatches are pathname branching inside a server component or
client-side conditional rendering. Both are brittle and easy to ship by accident.

Resolution: the root layout owns `<html>`, `<body>`, fonts and metadata only. Chrome
lives in a `(store)` route-group layout. Checkout and account can gain their own group
layouts later without moving routes or chrome.

### 5. A React "provider" would end the Server Components default

The phrase `CommerceProvider` reads as a React context provider. The moment a header
badge or a product grid consumes that context, a client boundary sits above the page
tree and the "Server Components by default" rule is gone. The boundary would be set on
day one, invisibly.

Resolution: the commerce module is a server-side gateway with plain async functions,
not a React provider, and it is marked provisional in the file header. Naming and
module shape are recorded so the next phase does not reinterpret it.

### 6. An empty homepage must not become the production homepage

A header, footer and labelled slots is an internal scaffold. Nothing in the original
plan stopped it from being deployed and indexed as the real homepage.

Resolution: `robots.ts` disallows crawling while `site.url` is still the placeholder
`https://example.com`. The site becomes indexable only when a real origin is set. This
needs no extra environment variable and cannot be forgotten separately from the domain.

### 7. Media decisions were missing while the deferred components are the heaviest assets

The supplied hero uses a background video and a canvas pixel fade; the shelf draws
twelve SVG products. On Indian mobile networks, an autoplaying multi-megabyte MP4 is
the largest LCP and data cost on the site, and a cross-origin video on canvas fails
outright without CORS headers.

Resolution: no media ships in this pass. The following is recorded as a precondition
for the hero prompt: a static poster is the LCP element, video is muted, `playsInline`,
`preload="none"`, respects reduced motion and save-data, and the video host is
allowlisted in `images.remotePatterns` alongside the image CDN.

### 8. Money and the commerce contract were under-specified

"INR paise" fixes the unit but not the representation. `bigint` breaks JSON across the
server/client boundary and on Medusa payloads. Plain `number` invites decimals.
Payment gateways disagree on units: Razorpay takes paise, Cashfree takes a rupee
decimal string.

Resolution: `type Paise = number & { readonly __brand: "Paise" }`, integer only, one
`formatINR()` using `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })`,
and gateway unit conversion belongs in the future payment adapter, not in UI code.

### 9. The checklist in the original plan could not pass

`vitest run` fails with no test files. `tsc --noEmit` before the first `next build`
type-checks against a different `tsconfig.json` than the one Next generates.
`next lint` was removed in Next 16, so the script must be `eslint .`. The plan also
never named `postcss.config.mjs`, `components.json`, `vitest.config.ts` or
`next-env.d.ts`.

Resolution: the definition of done below names every file and fixes the command order.

### 10. Disagreement on the commerce contract

The zoom-out lens argues the types and interface should not exist at all: an interface
with no implementation and no call sites cannot be validated, and cart, order,
customer and address shapes depend on payment, tax, shipping and account decisions that
are all deferred. The readiness lens accepts the types but requires the money shape,
error model and method signatures to be fixed now, or dropped.

Resolution: keep catalog-domain types and a provisional gateway interface, because the
original brief asks for the boundary and the user selected it. Keep cart, order,
customer and address types out of this pass, because their shapes are not decidable
yet. This is open question 1 below.

### 11. Disagreement on the homepage

The zoom-out lens argues that empty slots prove nothing about the design system and
ship a visibly unfinished page; it proposes one real section built from tokens instead.
The user selected labelled slots. The slots are kept, and the placeholder-origin
`noindex` rule in finding 6 controls the deployment risk.

### 12. Deliberate departures from reviewer advice

These are recorded so they are decisions, not oversights:

* `app/loading.tsx`, `app/error.tsx`, `app/robots.ts` and `app/sitemap.ts` are kept
  because the original brief lists them. `loading.tsx` will rarely show on a static
  page; that is accepted.
* `zod` is kept for environment validation because the brief asks for it. The schema is
  split into client and server modules and imported from `next.config.ts` so a missing
  variable fails the build.
* `react-hook-form` is **not** installed in this pass. It has no form to serve. It
  returns with the first real form.
* No error-tracking SDK, no `instrumentation.ts`, no health route, no Playwright and no
  Testing Library in this pass. Each is recorded with a trigger instead.

## Goals vs. Non-Goals

**In-scope goals**

* A Next.js 16 App Router project that installs, lints, type-checks, tests and builds.
* Strict TypeScript (6.0.3) with the `@/*` alias.
* Tailwind 4 with one token authority and no hardcoded colours in components.
* shadcn/ui installed into `src/components/ui` with at least one primitive added.
* Root layout without chrome; a `(store)` group layout holding header and footer.
* A homepage with labelled, accessible, visually marked slots for the deferred hero and
  product shelf, and nothing else.
* `not-found`, `error`, `loading`, `robots` and `sitemap` routes.
* `config/site.ts` as the single source for placeholder brand values and navigation.
* INR money type, catalogue types and a provisional server-side gateway interface.
* Environment validation split into client and server modules.
* Metadata, canonical URL, Open Graph foundations from `site.ts`.
* Vitest with one test on the money formatter.
* README, `.env.example`, `.gitignore`, `docs/architecture.md`.

**Out-of-scope non-goals**

* The hero section, the product shelf, any catalogue page, any product data, images,
  prices, ingredients, claims or brand identity.
* Cart, checkout, payments, accounts, orders, shipping, email, search and filtering.
* Medusa, PostgreSQL, Redis, Razorpay, Cashfree, Shiprocket, authentication.
* Dark mode, animations beyond focus and hover transitions, i18n, and Devanagari
  subsets.
* Any fetching of commerce data. The gateway interface has no implementation.

## Alternatives Weighed

| Option | Reason rejected |
| --- | --- |
| Paste both supplied components verbatim | They carry invented products, USD prices, a `SKASMAN` wordmark, external CDN media and a required `motion` dependency. All four conflict with the brief's rules on invented data, INR, configurable branding and minimal dependencies. |
| Port both components to tokens now | Needs product data that does not exist and locks the hero and shelf design before their dedicated prompts. |
| Coming-soon holding page | Adds newsletter and marketing surface that was not requested and would be thrown away. |
| Bare empty `<main>` | Chosen against: the user wants visible, labelled slots so the next prompts have a defined mount point. |
| One development codename for the brand | Rejected: any coined name reads as a real brand and would leak into metadata. Literal placeholders chosen instead. |
| Real brand details now | Not available; the brief says not to invent them. |
| Commerce provider registry with a Medusa skeleton | No backend exists; the skeleton would be an untested contract with a fake shape. |
| Commerce types and interface only | Chosen, with cart/order/customer/address deferred. Open question 1. |
| No commerce module at all | Argued by the zoom-out lens; rejected because the brief asks for the boundary. |
| TypeScript 7.0.2 (registry latest) | Outside the declared support range of `eslint-config-next` and `@typescript-eslint/parser` (`<6.1.0`). |
| TypeScript 5.9.3 | Supported, but 6.0.3 is the highest version inside the same range and keeps a shorter upgrade path. |
| `tailwind.config.js` | Tailwind 4 is CSS-first; tokens live in `@theme` inside `globals.css`. |
| Two token vocabularies (brand plus shadcn) | Causes drift and breaks opacity modifiers. One authority chosen. |
| Dark mode block from `shadcn init` | No dark palette has been designed. Removed, `color-scheme: light` set. |
| Separate `features/products` and `features/categories` | Would create two fetchers and two shapes for one catalogue, and force filter logic to be kept in sync across folders. One `catalog` domain chosen. |
| Empty feature folders committed with `.gitkeep` | Not durable, and an empty folder is an invitation to put code in it without a rule. Documented in `docs/architecture.md` instead. |
| `public/{images,icons,fonts}` | Contradicts `next/font`, `app/icon` conventions and remote `next/image` sources. |
| Vitest with Testing Library and jsdom | No components worth testing in this pass; adds dependencies with no consumer. |
| Playwright in the foundation | No flows to exercise until cart exists. |

## Key Decisions & Staging for Next Steps

### A. Pinned toolchain

Exact versions, one install, one lockfile:

```
next 16.5.1        react 19.3.1        react-dom 19.3.1
typescript 6.0.3   @types/react 19.3.3 @types/react-dom 19.3.0
@types/node 24.19.5 tailwindcss 4.3.5  @tailwindcss/turbopack 4.3.5
eslint 10.16.0     eslint-config-next 16.5.1
zod 4.6.7          lucide-react 1.89.0  vitest 5.1.2
server-only 0.0.1  shadcn 4.24.1 (runtime, for shadcn/tailwind.css)
```

`engines.node` is `>=24 <25`. `packageManager` records npm 11. `package-lock.json` is
committed before the first feature. No `--force` or `--legacy-peer-deps`.

### B. Scaffold procedure

The target folder name `Skincare - Copy` is not a valid npm package name (uppercase and
spaces), so `create-next-app .` will refuse it. The procedure is:

1. `create-next-app` into a sibling temp folder named `skincare-web` with every flag
   passed explicitly and `--skip-install --disable-git`.
2. Move all contents, including dotfiles, into `C:\TUF\project\Skincare - Copy`.
3. Set `name` to `skincare-storefront` and pin every version in `package.json`.
4. One `npm install`.
5. `git init` and commit the green scaffold before `shadcn init`. (Not performed in this
   pass; the working directory was not a git repository and no commit boundaries were
   requested.)
6. `shadcn init -d -b radix` (the `radix-nova` preset, Lucide icons, CSS variables),
   then re-check `package.json` because the CLI installs its own dependencies.
7. `shadcn add` is not needed separately: `radix-nova` generated `button.tsx` during
   init. `separator` was not added because nothing uses it yet.
8. Create `.env.local` from `.env.example` before the first build.

`.gitignore` gains `!.env.example` because the Next template ignores `.env*` wholesale.

### C. Token rules

* `src/app/globals.css` is the only CSS entry point and the only owner of tokens.
* Raw brand values in `:root` (oklch). `@theme inline` maps them to Tailwind names
  exactly once. No component contains a hex or oklch literal.
* Palette: ivory and off-white surfaces, beige neutral, one muted sage accent, charcoal
  text. No decorative gradient.
* `.dark` removed; `color-scheme: light` set explicitly.
* `Container` is a `components/ui` primitive, because chrome and page content both use
  it.

### D. Structure (documented, created on demand)

```
src/app/
  layout.tsx            html, body, fonts, metadata only, no chrome
  globals.css           tailwind import, :root values, @theme inline
  error.tsx             "use client", self-contained, no server imports
  not-found.tsx
  loading.tsx
  robots.ts
  sitemap.ts
  (store)/
    layout.tsx          SiteHeader + SiteFooter
    page.tsx            slot composition only
    _components/        hero-slot.tsx, shelf-slot.tsx
src/components/ui/      shadcn primitives + container.tsx
src/config/site.ts      name, description, url, email, nav
src/lib/
  utils.ts              cn only
  env/client.ts         NEXT_PUBLIC_* only
  env/server.ts         import "server-only"
  commerce/
    types.ts            Money, Product, ProductVariant, ProductImage, Category
    format.ts           formatINR, Money helpers
    gateway.ts          provisional server interface, no implementation
src/types/global.d.ts   ambient only
docs/architecture.md    target tree and placement rules
```

`features/` is documented but not created. When the first catalogue route exists, the
domain is `features/catalog/` with an optional and consistently named set:
`components/`, `data.ts` (server-only), `actions.ts`, `schema.ts`, `types.ts`. Money
formatting does not live there; it stays in `lib/commerce/format.ts` so cart and
checkout cannot reimplement it.

`services/api`, `hooks`, `styles`, `components/shared`, `features/home`,
`features/products`, `features/categories` and `public/{images,icons,fonts}` are not
created.

Placement rule: primitive with no domain knowledge goes to `components/ui`; a module
used by one route lives in that route's `_components`; anything crossing two domains
lives in `lib/commerce` or a feature folder, and features never import each other.

### E. Contracts

* `Money` is `{ amount: Paise; currency: "INR" }`. `Paise` is a branded integer
  `number`, not `bigint`. `formatINR` is the only formatter and is covered by the test.
* `CommerceGateway` (working name) exposes async catalogue reads only:
  `listCategories()`, `listProducts(filters)`, `getProductByHandle(handle)`. Every
  method throws `NotImplementedError` in this pass. The file header states that the
  shape is provisional and will be replaced by the Medusa adapter.
* `env/client.ts` and `env/server.ts` are validated with zod at module scope;
  `next.config.ts` imports the server module so a missing variable fails the build, and
  the error lists variable names only, never values.

### F. Homepage slots

Each slot is a server component in `app/(store)/_components/` that renders a
`<section>` with `data-slot`, an `aria-label` naming the future section, the standard
page container and vertical rhythm, and a dashed outline visible in development. The
slot contains no marketing copy, no product data and no client JavaScript. The homepage
composition is `HeroSlot` followed by `ShelfSlot`.

`robots.ts` disallows all crawling while `site.url` equals `https://example.com`. The
sitemap lists the homepage only.

### G. Definition of done

Files that must exist: `package.json`, `package-lock.json`, `tsconfig.json`,
`next.config.ts`, `eslint.config.mjs`, `components.json`, `vitest.config.mts`,
`next-env.d.ts` (generated, ignored), `.gitignore`, `.env.example`, `README.md`,
`docs/architecture.md`, and every file in the tree in section D. `postcss.config.mjs` is
not used because Tailwind runs through `@tailwindcss/turbopack`.

Commands, in this order, all exit 0:

1. `npm ls --depth=0` shows the pinned versions and no invalid peers.
2. `npm run build` produces the homepage, `not-found`, `robots.txt` and `sitemap.xml`.
3. `npm run typecheck` (`tsc --noEmit`).
4. `npm run lint` (`eslint .`).
5. `npm run test` (`vitest run`) passes one money formatter test.
6. Dev server: homepage renders header, footer and two labelled slots at 360 px,
   768 px and 1280 px with no horizontal overflow; keyboard focus is visible on every
   link and button; the placeholder origin returns a `noindex` robots policy.

### H. Resolved questions

1. **Commerce scope.** Catalogue types plus a provisional gateway interface are kept,
   with no implementation and no mock adapter. Cart, order, customer and address
   contracts are deferred.
2. **Accent colour.** Muted sage is the single accent token, paired with ivory, cream,
   beige and charcoal.
3. **Feature taxonomy.** One `catalog` domain; money formatting stays in
   `lib/commerce/format.ts`.

### I. Triggers for deferred work

| Deferred | Trigger |
| --- | --- |
| `react-hook-form` | First real form (account or checkout). |
| Cart and customer types | First cart read/write path, after payment and shipping units are chosen. |
| `instrumentation.ts`, error tracking | First deploy target, or first server action. |
| Playwright | First cart or checkout flow. |
| Dark mode | Only if a dark palette is designed. |
| Hero and shelf integration | Their dedicated prompts, after the media budget in finding 7 is accepted. |
