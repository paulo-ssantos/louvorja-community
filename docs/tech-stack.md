# Tech stack

What we build with and how settled each choice is. Reasons live in the linked decision. How the pieces connect is in [Architecture](agents/architecture.md).

| Area | Choice | Status |
| --- | --- | --- |
| Repository | Turborepo monorepo, TypeScript | Proposed |
| Web app | Vue 3 and Nuxt | [Accepted](adr/0004-use-nuxt-for-the-web-app.md) |
| Web hosting | Vercel | Proposed |
| API | NestJS | [Proposed](adr/0006-nestjs-is-the-only-application-api.md) |
| Login, database, file storage | Self-hosted Supabase: Auth, Postgres, Storage | [Proposed](adr/0006-nestjs-is-the-only-application-api.md) |
| Public gateway | Kong | [Proposed](adr/0006-nestjs-is-the-only-application-api.md) |
| Server | An existing VPS | Accepted. Its disk and transfer limits are not recorded yet |
| API contract | OpenAPI, generated from the NestJS code | Proposed |
| Database changes | Sqitch | [Accepted](adr/0010-manage-the-database-with-sqitch.md) |
| Database queries | Kysely | [Accepted](adr/0011-query-the-database-with-kysely.md) |
| Package manager | pnpm | [Accepted](adr/0012-use-pnpm.md) |
| Planning and specifications | [OpenSpec](agents/workflow.md) | Accepted |
| Code license | [MIT](../LICENSE) | Accepted |

## Languages

- **Everything in the repository is in English:** code, documentation, commits, specifications, agent skills and memories.
- **The interface is translated.** Brazilian Portuguese is the main language and Spanish is the second. No interface text is written directly in components.
