# Naming and Language Conventions

## Core rule

English is the canonical language of the codebase. Use English for all names that developers, tools, APIs, or persisted data consume. Vietnamese and other natural-language translations belong only in localization resources.

Do not introduce Vietnamese names, Vietnamese transliterations, or mixed-language names in source code. For example, use `project`, `site`, and `household`, not `duAn`, `khuDat`, or `hoGiaDinh`.

## Naming by artifact

| Artifact | Convention | Example |
| --- | --- | --- |
| React components, classes, types, interfaces | `PascalCase` | `ProjectSummary`, `HomeDnaAnswers` |
| Functions, variables, object properties | `camelCase` | `createProject`, `siteWidth` |
| Hooks | `use` + `PascalCase` concept | `useProjectSession` |
| Boolean values | `is`, `has`, `can`, or `should` prefix | `isCurrent`, `hasConsent` |
| Event callbacks | `on` prop and `handle` implementation | `onSubmit`, `handleSubmit` |
| Constants and stable machine enum values | `SCREAMING_SNAKE_CASE` | `MAX_RETRY_COUNT`, `ANALYSIS_PENDING` |
| Component files | `kebab-case.tsx` | `project-summary.tsx` |
| Other source files and directories | `kebab-case` | `project-session.ts`, `design-system/` |
| Route segments and URL slugs | English `kebab-case` | `/projects/[projectId]/home-dna` |
| API resources | English plural nouns | `/api/v1/projects` |
| Query parameters and JSON fields | English `camelCase` | `projectId`, `siteWidthM` |
| Database tables and columns | English `snake_case` | `project_versions`, `created_at` |
| CSS classes | English `camelCase` for CSS Modules | `actionPanel`, `primaryButton` |
| Test files | source name + `.test` or `.integration.test` | `project-session.test.ts` |
| Test descriptions | English behavior statements | `should restore the saved session` |

Use `Id`, `Api`, `Url`, and `Html` inside PascalCase or camelCase names so word boundaries remain clear: `projectId`, `ApiClient`, and `siteUrl`.

## Semantic naming

- Name domain concepts consistently. Prefer one canonical term and avoid synonyms such as `project`, `job`, and `case` for the same entity.
- Use nouns for data and components: `projectVersion`, `RecommendationCard`.
- Use verbs for actions and functions: `createProject`, `validateAnswers`.
- Include units in numeric names when the type does not express them: `siteWidthM`, `timeoutMs`.
- Avoid vague names such as `data`, `item`, `info`, `helper`, `utils`, and `manager` when a domain-specific name is available.
- Do not prefix interfaces with `I` or types with `T`.
- Keep public API and generated-contract names aligned with the backend source of truth. Do not rename generated fields locally.

## Localization

- Never hard-code user-facing text in React components, validation logic, metadata, fixtures, or API adapters.
- Store translations under locale-specific resources such as `src/i18n/locales/en/` and `src/i18n/locales/vi/`.
- Use semantic English keys that describe meaning, not the source sentence. Example: `onboarding.householdSize.validation.required`.
- Keep localization keys identical across locales. Only translated values may use Vietnamese.
- Use BCP 47 locale identifiers where locale tags are required, such as `en` and `vi-VN`.
- User-provided content may be in any language and must not be treated as source-code naming.
- Generated API examples containing Vietnamese are allowed only when they intentionally demonstrate localized user content; generated files must not be edited manually.

## Technical language

Write comments, commit messages, branch names, logs, error codes, analytics events, tests, and technical documentation in English. Runtime messages intended for users must resolve through localization resources.

## Existing code

Legacy hard-coded copy must not be copied into new code. When modifying an affected feature, move its user-facing copy to localization resources. Vietnamese route segments are allowed only as compatibility sources in redirect configuration and redirect tests; every canonical route and route folder must use English.
