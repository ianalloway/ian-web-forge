# AGENTS.md - AI Agent Guidelines for ian-web-forge

## Overview

Matrix-themed developer portfolio for Ian Alloway — a single-page React SPA plus a handful of
lazy-loaded routes (Now, HireMe, Toolkit, Demos, Bots, Kelly). No backend: the newsletter form on
the homepage posts to Netlify Forms (see `public/__forms.html` + `netlify.toml`). There is no
contact form — the contact section is a `mailto:` link.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS + a small hand-picked set of shadcn/ui primitives (`src/components/ui/`)
- React Router (lazy-loaded routes), react-helmet-async for SEO tags

## Commands

```bash
npm ci
npm run dev       # Vite dev server → http://localhost:8080 (port set in vite.config.ts)
npm run build     # production build → dist/
npm run lint      # ESLint
npm run typecheck # app + Vite configuration
npm test          # lint, type checks, and unit tests
npm run test:unit # vitest only
npm run preview   # preview a production build
npm run check:forms  # verify the Netlify form wiring (needs a build first)
npm run check:prerender  # verify per-route HTML, rewrites and share cards (needs a build first)
npm run check:browser    # load every route in Chromium: errors, one <h1>, overflow, axe (needs a build first)
```

`npm run typecheck` checks both referenced TypeScript projects explicitly; a root `tsc --noEmit`
does not traverse the references. `package-lock.json` is committed for repeatable installs. Unit tests are vitest,
colocated with the code as `src/**/*.test.ts`, configured in `vite.config.ts`.
`scripts/check-browser.mjs` is the browser check: it serves `dist/`, loads every sitemap route plus
a 404 at 390px and 1366px, and fails on page errors, a page without exactly one `<h1>`, horizontal
overflow, or any axe WCAG 2 A/AA violation (colour contrast included). New pages must pass it.

## CI

- `.github/workflows/ci.yml` — checkout → `npm ci` → lint → typecheck → unit tests → build →
  form check → prerender check → browser check (Playwright Chromium + axe). Runs on every push/PR against `main`.
- `.github/workflows/codeql.yml` — GitHub CodeQL security scanning (scheduled + push/PR).
- `.github/workflows/form-check.yml` — probes the **live** Netlify form wiring. The read-only probe
  is safe to run anytime; the live submission is opt-in (`workflow_dispatch` with `submit: true`,
  or a commit message containing `[form-submit]`) and creates a real Forms entry.
- CodeRabbit (`coderabbit.yaml`) reviews PRs automatically; no manual step required.

## Deployment

Netlify (`netlify.toml`): `npm run build`, publish `dist/`, SPA rewrite to `index.html`. No
serverless API and no environment variables required (see `env.example`). A Vercel integration also
builds preview deployments; Netlify Forms does not work on those, so only test the signup against
Netlify URLs.

## Newsletter form — read before touching it

The signup is pure Netlify Forms, and its failure mode is silent: a broken wiring still returns HTTP
200, so the browser shows success while nothing is recorded. That bug shipped once already.

- `public/__forms.html` is **load-bearing**. Netlify's form detection scans deployed HTML, and this
  plain file is what it detects. It also gives the client a POST target that is a real file, so the
  catch-all rewrite does not intercept it. Deleting it silently breaks every signup.
- `netlify.toml`'s `/* -> /index.html 200` rewrite answers *any* path with the app shell, so a 200
  from `/` proves nothing. `src/lib/newsletter.ts` therefore posts with `redirect: "manual"` and
  treats only a redirect, or a 2xx whose body is not the app shell, as a recorded submission.
- Netlify stores **only** fields declared on the detected form. Any field added to the client
  payload must also be declared in `public/__forms.html` and `index.html`. `npm run check:forms`
  enforces this after a build and runs in CI.

## Tailwind entry point — read before touching `src/index.css`

This project runs Tailwind **v4** (`@tailwindcss/postcss`) with a v3-style JS config pulled in by
`@config`. The first two lines of `src/index.css` are load-bearing:

```css
@import "tailwindcss";
@config "../tailwind.config.ts";
```

Do not swap that `@import` back for `@tailwind base; @tailwind components; @tailwind utilities;`.
Those directives still parse under v4 and the build still succeeds, but they do not pull in the
theme layer: `--spacing`, `--text-*` and the colour scales are never defined, so every utility
derived from them (`px-4`, `text-sm`, `gap-3`, `w-20`, `p-3` …) is silently dropped from the
stylesheet, while static ones like `flex-wrap` and `min-h-screen` survive. The result is a site
that builds clean, passes every check, and renders with no padding and no type scale.

That shipped once. To check it after a build:

```bash
grep -c -- '--spacing:' dist/assets/*.css   # must be 1, not 0
grep -o '\.px-4[,{ :]' dist/assets/*.css   # must match
```

## Prerendering and share cards

`npm run build` runs `scripts/prerender.mjs` after Vite. Link unfurlers (Slack, LinkedIn, iMessage,
X) do not run JavaScript, so it writes `dist/<route>.html` for every route with that route's own
`<head>` (title, description, canonical, og/twitter tags) and an otherwise empty app shell, and adds
a rewrite for each to `dist/_redirects` above the SPA catch-all. `/toolkit` is the one route rendered
in full and hydrated. Every experiment also gets a 1200×630 share card at `dist/og/<slug>.png`,
drawn by `scripts/og-card.mjs` (satori + resvg-wasm, no native binaries) from its catalog title.

Route metadata lives in `src/lib/experiments.ts` (experiments) and `src/lib/pageSeo.ts` (other
pages); App.tsx and the prerender read the same data. `src/main.tsx` removes the static head tags
before a client render so they are not doubled. `npm run check:prerender` runs in CI.

## Content updates

- Public repo catalog: `src/pages/Toolkit.tsx` (`CORE_SECTION` + `START_HERE`).
- Academic papers: add the PDF to `/public/papers/`, then update the `academicPapers` array in
  `src/pages/Index.tsx`.

## Routes

`/`, `/now`, `/hireme`, `/toolkit`, `/demos`, `/bots`, `/lab`, a catch-all 404, and one route per
interactive experiment (`/judge`, `/kelly`, `/lorenz`, …). Keep `Index.tsx` and `HireMe.tsx`
intact — they're the hire-me-critical pages.

## Adding an experiment

Every experiment is catalogued in `src/lib/experiments.ts` (title, description, category). The
route in `App.tsx` takes its SEO from there with `experimentSeo("/path")`, `/lab` lists it, and
`src/lib/experiments.test.ts` fails if a route is missing from the catalog or the sitemap. So: add
the page, the route, the catalog entry, and a `<url>` in `public/sitemap.xml`.
