# Architecture

This document records the target layout and the rules that decide where code
goes. It is the source of truth for structure; directories are created when a
second file needs them, not in advance.

## Target tree

```
src/
  app/
    layout.tsx            html, body, fonts, metadata. No visual chrome.
    globals.css           Tailwind import, :root values, @theme inline mapping
    error.tsx             "use client", self-contained
    not-found.tsx
    loading.tsx
    robots.ts
    sitemap.ts
    (store)/
      layout.tsx          chrome for storefront routes only
      page.tsx            composition, no fetching
      _components/        route-local components for this segment
  components/
    ui/                   shadcn primitives and Container
  config/
    site.ts               human-edited values and navigation
  lib/
    utils.ts              cn only
    env/
      client.ts           NEXT_PUBLIC_* only
      server.ts           import "server-only"
    commerce/
      types.ts            contract types crossing more than one feature
      format.ts           the only INR formatter
      gateway.ts          provisional catalogue interface, no implementation
  types/
    global.d.ts           ambient declarations only
  features/
    catalog/              created with the first catalogue route
```

`features/catalog` is the only planned feature domain for now. Category pages
are filtered product listings, so products, collections and categories share
one domain rather than three. When it exists, its files use one template, all
parts optional:

```
features/catalog/
  components/
  data.ts                 server-only reads, sole owner of cache tags
  actions.ts              server actions
  schema.ts               zod schemas for forms and boundaries
  types.ts                feature-local types
```

## Placement rules

1. A primitive with no domain knowledge goes in `components/ui`.
2. A component used by one route lives in that route segment's `_components`.
3. A type or helper used by two or more features lives in `lib`.
4. Features may import `components/ui` and `lib`. Features must not import
   another feature's internals.
5. Only `lib/commerce/data.ts` may talk to a commerce backend. UI components
   never call `fetch` for commerce data.
6. `lib/env/server.ts` and `lib/commerce/data.ts` must never be imported by a
   `"use client"` module.
7. `src/config` holds human-edited values. `src/lib` holds code.

## Rendering rules

* Server Components are the default. `"use client"` is allowed only where
  interactivity or a browser API requires it.
* The root layout carries no chrome. Checkout and account can later get their
  own route-group layouts without moving routes.
* The homepage composes slot components. It does not fetch.

## Styling rules

* `src/app/globals.css` is the only CSS entry point and the only file that
  defines raw colour values.
* Brand values live in `:root`; `@theme inline` maps them to Tailwind names
  exactly once. Components use the mapped utilities and never a hex, rgb or
  oklch literal.
* Dark mode has no designed palette. The `.dark` block was removed and dark
  utilities are scoped to a class that is never applied, so an operating
  system dark preference cannot invert the site.
* Use `Container` for page width and horizontal padding. Do not re-create the
  max-width and padding pair inline.

## Money

`Money` is `{ amount: Paise; currency: "INR" }`, where `Paise` is a branded
integer number of minor units. `formatINR` in `lib/commerce/format.ts` is the
only display formatter. Payment gateways disagree on units (some take paise,
some take rupee decimal strings), so conversion belongs in a future payment
adapter, not in UI code.

## Deferred work and triggers

| Item | Trigger |
| --- | --- |
| `features/catalog` | First catalogue route |
| `react-hook-form` | First real form |
| Cart and customer contracts | First cart read or write, after payment and shipping units are chosen |
| Error tracking and `instrumentation.ts` | First deploy target or first server action |
| Playwright | First cart or checkout flow |
| Hero and product shelf | Their dedicated prompts, after a media budget is agreed |
