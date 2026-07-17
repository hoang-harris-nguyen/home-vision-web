# Next.js Architecture Standard

This document is the source of truth for building Home Vision Web with Next.js 16 App Router.

## Supported stack

- Next.js 16.2.x App Router
- React 19.2.x
- TypeScript in strict mode
- CSS Modules
- Vitest and Testing Library

Check `package.json` before using a framework API. Read the matching documentation bundled under `node_modules/next/dist/docs/` and verify unstable guidance against the official Next.js documentation.

## Required project structure

```text
src/
  app/
    (vi)/
      layout.tsx
      page.tsx
      get-started/
      projects/
      review/
    (en)/
      en/
        layout.tsx
        page.tsx
        get-started/
    global-error.tsx
    not-found.tsx
    robots.ts
    sitemap.ts
  components/
    marketing/
    onboarding/
    project-flow/
    readiness/
    result/
    ui/
  i18n/
    locales/
      en/
      vi/
  api/
    client/
    generated/
    schema/
  lib/
public/
scripts/
docs/
```

## Routing rules

- Route folders and URL segments use English `kebab-case`.
- Use `[param]` for dynamic segments and type params as promises in App Router pages and layouts.
- Use route groups only for organization or shared layouts; route-group names never appear in URLs.
- Keep route files thin. A `page.tsx` should resolve params, metadata, and server data, then compose feature components.
- Vietnamese remains the unprefixed default at `/`. English uses `/en`.
- The `(vi)` and `(en)` groups have separate root layouts so each document emits the correct `<html lang>` without changing public URLs.
- A language switch crosses root layouts and therefore performs a full document navigation. This is intentional.
- Preserve renamed public routes with permanent redirects in `next.config.ts`.

## Server and client boundaries

- Pages and layouts remain Server Components by default.
- Add `"use client"` only to the smallest component that requires state, event handlers, effects, context, or browser APIs.
- Never import server secrets or server-only modules into a Client Component.
- Providers should wrap the narrowest route subtree that needs them.

## Localization rules

- English is mandatory for identifiers, files, folders, routes, API fields, tests, comments, and technical documentation.
- User-facing Vietnamese is allowed only under `src/i18n/locales/vi/`.
- User-facing English is stored under `src/i18n/locales/en/` or a shared typed locale module.
- Components consume locale values; they do not define translated sentences.
- New translation keys must be semantic and feature-scoped, for example `onboarding.site.dimensions.required`.
- Locale resources must preserve the same data shape across languages when a feature supports both locales.

## Ownership and colocation

- `src/app` owns routing, layouts, metadata, loading, error, and not-found files.
- Feature folders under `src/components` own their components, CSS Modules, local models, and colocated tests.
- Components must not import CSS or implementation modules from `src/app`.
- Route-specific implementation may be colocated under an App Router private folder such as `_components` when it is not reused.
- Generated API files are never edited manually.

## Error and loading conventions

- Every asynchronous route area should provide `loading.tsx` when a meaningful skeleton or status is possible.
- Expected errors are rendered explicitly by the owning Server Component or action.
- Unexpected errors bubble to the nearest `error.tsx`; root failures use `global-error.tsx`.
- Unknown resources call `notFound()` and use a `not-found.tsx` fallback.
- Error UI must not expose internal messages, tokens, stack traces, or request payloads.

## Metadata and scripts

- Use the Metadata API and metadata file conventions for titles, descriptions, robots, sitemap, icons, and social images.
- Do not manually render `<head>` in a layout.
- Global pre-hydration scripts use `next/script` with `beforeInteractive` and a stable `id`.

## Required verification

Run all commands before committing:

```bash
pnpm test:structure
pnpm test
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

`test:structure` prevents locale, copy, and ownership rules from silently regressing.

## Official references

- https://nextjs.org/docs/app/getting-started/project-structure
- https://nextjs.org/docs/app/guides/internationalization
- https://nextjs.org/docs/app/getting-started/server-and-client-components
- https://nextjs.org/docs/app/getting-started/error-handling
- https://nextjs.org/docs/app/api-reference/file-conventions/layout
- https://nextjs.org/docs/app/api-reference/components/script
