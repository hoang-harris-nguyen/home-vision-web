# ADR-001: Use Locale-Specific App Router Root Layouts

## Status

Accepted

## Date

2026-07-17

## Context

Home Vision Web serves Vietnamese at unprefixed URLs such as `/` and `/get-started`, while English uses `/en`. A single root layout previously hard-coded `lang="vi"`, causing English pages to emit an incorrect document language. Route-owned styles were also imported by feature components, and Vietnamese runtime copy was spread across implementation files.

The architecture must follow Next.js 16 App Router conventions, preserve existing public URLs, keep locale copy isolated, and remain understandable to future developers and coding agents.

## Decision

- Use `(vi)` and `(en)` route groups with independent root layouts.
- Keep Vietnamese public URLs unprefixed and English URLs under `/en`.
- Store translated copy under `src/i18n` and prohibit Vietnamese runtime literals elsewhere through `test:structure`.
- Keep feature CSS beside the feature components that consume it.
- Use Next.js metadata, Script, error, loading, and not-found conventions.

## Alternatives considered

### Dynamic `[lang]` segment

This is the simplest official shape for fully prefixed locales, but it naturally produces `/vi` and `/en`. Preserving unprefixed Vietnamese URLs would require a proxy rewrite layer and introduce another routing mechanism. Rejected for the current two-locale URL contract.

### One global root layout

This preserves client-side navigation across all routes but cannot set a correct static document language for both `/` and `/en`. Rejected because document language is an accessibility and SEO invariant.

### Duplicate pages without route groups

This matches the old layout but causes locale structure and ownership to drift as the application grows. Rejected because the duplication is not enforced by a shared architectural boundary.

## Consequences

- English documents emit `lang="en"`; Vietnamese documents emit `lang="vi"`.
- Switching between locale root layouts performs a full page load, as documented by Next.js.
- Existing public URLs remain unchanged.
- Adding a locale or localizing product routes requires a deliberate route decision rather than copying pages ad hoc.
- Architecture checks fail when Vietnamese copy leaks outside locale resources or components depend on route-owned implementation files.
