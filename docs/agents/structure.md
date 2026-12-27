# Repository structure

Everything here exists except `packages/`, which appears with the first shared package.

## Layout

```text
apps/
  web/              Nuxt website
  api/              NestJS API
packages/
  api-contracts/    TypeScript types generated from the API's OpenAPI description
db/                 Database changes, managed by Sqitch
docs/
  adr/              Decisions
  agents/           This engineering guide
openspec/           Specifications, planned changes and our planning workflow
.agents/            Skills shared by AI agents
.serena/            Shared memories for AI agents
railpack.json       How Coolify builds and starts the API
```

## Who owns what

| Path | Owns | Must not contain |
| --- | --- | --- |
| `apps/web` | Pages, server rendering, translations, accessibility, sign-in experience | Permission or publishing rules, database access, storage credentials, a second API |
| `apps/api` | Public contract, permissions, publishing, file checks, moderation, queries | Page state, sign-in sessions, schema changes |
| `db` | Every change to the application's [database](database.md), its users and its permission tests | Queries used by the API, changes to Supabase's schemas |
| `packages/api-contracts` | Browser-safe generated types | NestJS code, database types, configuration, secrets |

Create `packages/api-contracts` when the web app first uses the API, not before.

## Rules

- **Share code only when two real consumers need it.** Reading `.slja` files stays inside the API until something else needs it.
- **Import packages by name.** Never import from another app's source folder.
- **Apps deploy separately.** Building the web app must not require a running API.
- **Start flat.** Add subfolders when related files become hard to find, not in advance.
- **Keep tests next to the code they test.** The website's are in `apps/web/tests`, because most of them open the built site.
- **Name tests by what they need.** `*.spec.ts` runs in `pnpm check`. `*.db.spec.ts` needs Postgres and runs in `pnpm test:db`.
- **Add packages with `pnpm add`.** It writes the version to the catalog in `pnpm-workspace.yaml`, so two packages cannot use different versions by accident.

## Naming

| Thing | Style | Example |
| --- | --- | --- |
| Folders and API files | `kebab-case` with a NestJS suffix | `catalog.service.ts` |
| Vue components | `PascalCase` | `CollectionCard.vue` |
| Classes and types | `PascalCase` | `CollectionDetail` |
| Variables, functions, JSON fields | `camelCase` | `publishedAt` |

Use the English terms from the [Glossary](../glossary.md) in names.
