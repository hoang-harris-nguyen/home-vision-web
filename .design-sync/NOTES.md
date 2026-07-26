# design-sync notes — home-vision-web

## Shape: custom (Next.js app, NOT a component library)

home-vision-web is a Next.js 16 App Router **application**, not a publishable
component library — there is no `dist/`, no Storybook, and it's `private`. The
standard design-sync converter (`package-build.mjs`) does not apply. Instead a
small repo-owned builder produces the upload layout directly:

- **Builder:** `.ds-sync/hv/hv-build.mjs` (staged, gitignored). Uses esbuild
  (installed in `.ds-sync/node_modules`) to bundle the curated components into
  `_ds_bundle.js` (→ `window.HomeVision`), extract their CSS-Module CSS into
  `_ds_bundle.css`, compile each `.design-sync/previews/<Name>.tsx` into a
  preview card, and emit the `components/<group>/<Name>/{.jsx,.d.ts,.prompt.md,.html}`
  layout, `_vendor/hv-react.js` (React 19 global for cards), tokens, README, anchor.
- **Durable inputs (committed, under `.design-sync/`):** `registry.json`
  (component list + hand-written `.d.ts` bodies + summaries), `previews/*.tsx`
  (authored compositions with real `getMarketingCopy` data), `token-layer.css`
  (mirrors `src/app/globals.css` tokens, sans Tailwind, with fonts wired),
  `conventions.md` (README header), `config.json` (projectId pin).

## Scope decision

Only genuinely self-contained, bundleable components are synced (16): UI
primitives + props-driven presentational marketing sections + structural pieces.
The other ~58 feature components couple hard to `next/navigation`, `@/api/client`,
and the i18n runtime — they cannot render standalone and are intentionally excluded.
To add more later: pick components with no API/router/i18n-runtime coupling, add
to `registry.json`, author `previews/<Name>.tsx`, rebuild.

## Bundle mechanics

- `next/image` → plain `<img>` shim, `next/link` → `<a>` shim, `next/navigation`
  → noop router (`.ds-sync/hv/shims/`). React is external → single global copy
  from `_vendor/hv-react.js` (React 19 dropped UMD, so the vendor file is an
  esbuild IIFE assigning `window.React`/`window.ReactDOM`).
- No Tailwind build needed: curated components use CSS-Module classes + token
  vars only (verified: zero literal utility classes, no `@apply`).
- Referenced `public/` assets (`brand/*.svg`, 4 `images/*.webp`) are copied into
  the bundle root so cards resolve `/brand/...` and `/images/...`.

## Rebuild / re-sync

```sh
node .ds-sync/hv/hv-build.mjs          # rebuilds ds-bundle/ from durable inputs
python3 -m http.server 8919 --bind 127.0.0.1   # (in ds-bundle/) to render-verify
```
Then finalize_plan + write_files to project `57907bea-1cbb-4078-abd0-902b717ad505`.

## Known render warns / accepted substitutes

- Fonts load remotely via Google Fonts `@import` in `token-layer.css` (the app
  self-hosts via `next/font`; the DS loads them remotely — acceptable on
  claude.ai/design, which allows remote font `@import`). If offline-fidelity is
  ever needed, self-host the woff2 into `fonts/`.

## Re-sync risks (watch-list)

- `token-layer.css` is a hand-maintained mirror of `src/app/globals.css`. If the
  app's tokens change, update it by hand — it will NOT auto-track.
- `registry.json` `.d.ts` bodies are hand-written from the component signatures.
  If a component's props change, update its `dts` entry.
- Preview `copy` comes from live `getMarketingCopy` — copy edits flow through on
  rebuild, but a structural change to `MarketingCopy` could break a preview.
- The runnable builder lives in gitignored `.ds-sync/hv/`, but a committed
  snapshot is kept at `.design-sync/builder/` (the original design-sync converter
  was evicted mid-session and is gone). On a fresh clone, restore the runnable
  copy: `mkdir -p .ds-sync/hv && cp -r .design-sync/builder/* .ds-sync/hv/ &&
  (cd .ds-sync && npm i esbuild ts-morph @types/react)`, then rebuild.
