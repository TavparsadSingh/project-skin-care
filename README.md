# Skincare Storefront

Frontend foundation for a skincare and beauty storefront aimed at customers in
India. This repository currently contains the application shell, design tokens
and type contracts only. There are no products, no hero section, no product
shelf, no cart and no backend.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16.5.1 (App Router, Turbopack) |
| UI | React 19.3.1, TypeScript 6.0.3 (strict) |
| Styling | Tailwind CSS 4.3.5, wired through `@tailwindcss/turbopack` |
| Primitives | shadcn/ui (`radix-nova` preset) in `src/components/ui` |
| Icons | `lucide-react` |
| Validation | `zod` for environment variables |
| Tests | `vitest`, one suite for INR formatting |

TypeScript is pinned to 6.0.3 rather than the registry `latest` (7.0.2) because
`eslint-config-next` and `@typescript-eslint/parser` both declare
`typescript >=4.8.4 <6.1.0`.

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Copy `.env.example` to `.env.local` if you need to set any variable. Every
variable is optional at this stage, and an empty value is treated as unset.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`eslint .`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest, single run |
| `npm run test:watch` | Vitest in watch mode |

`next lint` does not exist in Next 16, so linting runs through ESLint directly.

## Environment variables

| Name | Scope | Required | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | browser | no | Public origin override. Currently unused by UI code. |
| `COMMERCE_API_URL` | server | no | Future commerce backend base URL. No adapter exists yet. |
| `COMMERCE_API_TOKEN` | server | no | Future server-side API token. Never exposed to the client. |

`src/lib/env/client.ts` and `src/lib/env/server.ts` validate these with zod at
module load. The server module is imported by the root layout so a malformed
value fails at build time, and error messages list names only, never values.

## Project structure

```
src/
  app/
    layout.tsx            html, body, fonts, metadata only
    globals.css           tailwind import and the only token definitions
    error.tsx             client error boundary, no chrome imports
    not-found.tsx
    loading.tsx
    robots.ts
    sitemap.ts
    (store)/
      layout.tsx          skip link, header, main, footer
      page.tsx            hero slot then shelf slot
      _components/        header, footer and the two placeholder slots
  components/
    ui/                   shadcn primitives plus Container
  config/
    site.ts               placeholder brand values and navigation
  lib/
    utils.ts              cn
    env/                  client and server validation
    commerce/             types, money formatting, provisional gateway
  types/                  ambient declarations only
docs/
  architecture.md         target tree and placement rules
```

## Placeholders to replace before launch

* `src/config/site.ts`: name, description, URL, email, Twitter handle.
* `https://example.com` appears in `metadataBase`, the sitemap and the robots
  policy. While that value is unchanged, `robots.ts` disallows all crawling and
  metadata marks the site `noindex`.
* The two homepage sections are labelled placeholders, not finished design.

## Deferred on purpose

Hero section, product shelf, catalogue pages, product data, cart, checkout,
accounts, payments, shipping, email, search, Medusa, PostgreSQL, Redis,
authentication. `react-hook-form` is not installed because no form exists yet.
`src/lib/commerce/gateway.ts` is an interface with no implementation and no
callers.
