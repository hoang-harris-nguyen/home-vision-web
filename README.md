This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## API contract

The frontend treats the runtime Swagger document exposed by the API service as the source of truth for API request/response types. Swagger JSON is generated automatically as part of normal API application bootstrap; no backend export or OpenAPI generation command is required.

From the frontend repository, run only:

```bash
pnpm api:generate
```

The command fetches `http://localhost:4000/openapi.json`, generates both the cached contract and TypeScript into temporary files, then publishes `src/api/schema/openapi.v1.json` and `src/api/generated/schema.ts` only after codegen succeeds. For another environment, override the Swagger endpoint:

```bash
OPENAPI_URL=https://api.example.com/openapi.json pnpm api:generate
```

Use `pnpm api:fetch` to refresh only the cached contract and `pnpm api:types` to regenerate types from the current cache. Import DTOs and enum unions from `@/api/generated/schema`; do not redefine API domain types in frontend code.

Mock data must also satisfy the generated contract. Local types are reserved for component props, reducer actions, validation state, and browser-only persistence metadata that are not API payloads.

## Architecture

The project uses Next.js 16 App Router with separate Vietnamese and English root layouts while preserving `/` as the default Vietnamese URL and `/en` for English. Feature UI owns its styles, and user-facing copy lives under `src/i18n`.

Read [`docs/nextjs-architecture.md`](docs/nextjs-architecture.md) before adding routes or features. The architectural decision is recorded in [`docs/decisions/ADR-001-nextjs-app-structure.md`](docs/decisions/ADR-001-nextjs-app-structure.md).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
