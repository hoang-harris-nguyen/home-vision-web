# Building with the Home Vision design system

These components are the real UI of **home-vision-web** — a Next.js 16 App Router
app for guiding Vietnamese families through pre-design home planning. Vietnamese
is the default locale; English (`/en`) is secondary. Keep that voice: calm,
plain-language, non-technical.

## Setup — no provider needed

Components are styled entirely by the **token layer + CSS Modules** shipped in
`styles.css`. There is no theme/context provider to wrap. Two setup steps only:

1. Ensure `styles.css` is loaded (it `@import`s the tokens, the Google fonts
   Be Vietnam Pro + Newsreader, and every component's compiled CSS).
2. Set the theme on a root element: `<html data-theme="light">` or
   `data-theme="dark"`. Both themes are fully defined; default is light.

Fonts: **Be Vietnam Pro** (`--font-be-vietnam-pro`, the sans body face) and
**Newsreader** (`--font-newsreader`, the serif accent). Without `styles.css`
loaded, components render in a fallback font and lose all token colors.

## Styling idiom — tokens, not hardcoded values

The components use **CSS Modules** (scoped, `camelCase` class names) that read
from **CSS custom-property tokens**. There are **no Tailwind utility classes**
in these components. When you write your own layout glue around them, use the
same token variables so it stays on-brand in both themes — never hardcode hex
colors.

| Token | Role |
|---|---|
| `--canvas` | page background |
| `--paper` | recessed / secondary surface |
| `--surface` | raised card surface |
| `--ink` | primary text & solid buttons |
| `--muted` | secondary text |
| `--line` | borders |
| `--soft-line` | subtle dividers |
| `--inverse` | text on dark/ink surfaces |
| `--shadow` | elevation shadow color |
| `--danger` / `--danger-soft` | error text / error background |
| `--font-be-vietnam-pro` / `--font-newsreader` | sans / serif families |

Example glue:

```jsx
<section style={{ background: "var(--paper)", color: "var(--ink)", padding: "48px 24px" }}>
  <h2 style={{ fontFamily: "var(--font-newsreader)" }}>Tiêu đề</h2>
  <HeroSection locale="vi" copy={copy} />
</section>
```

## Marketing sections take a `copy` object

The `Marketing/*` components (`HeroSection`, `ProcessSection`, `ProblemSection`,
`ProofSection`, `ScopeSection`, `PathsSection`, `FaqSection`, `ChangeSection`,
`MarketingHeader`, `FinalCtaSection`) are **pre-built, fully-composed localized
page sections**. Each takes a `copy` object (the localized marketing content) and,
where relevant, a `locale` (`"vi"` | `"en"`). Compose them top-to-bottom to build
the landing page — don't rebuild their internals. `SelectField` is controlled
(`value` + `onChange`); `ProjectStageRail` takes an ordered `stages` array with
`status: "complete" | "current" | "upcoming"`.

## Where the truth lives

- `styles.css` — the token layer, fonts, and every component's CSS.
- Each component's `.d.ts` (its exact props) and `.prompt.md` (usage summary).

Naming follows the repo standard: PascalCase components, `camelCase` CSS-module
classes, English identifiers; user-facing text is Vietnamese/English copy, never
hardcoded in logic.
