# Tech stack

What we build with and how settled each choice is. Reasons live in the linked decision. How the pieces connect is in [Architecture](agents/architecture.md).

| Area | Choice | Status |
| --- | --- | --- |
| Repository | Turborepo monorepo, TypeScript | [Accepted](adr/0016-run-tasks-with-turborepo.md) |
| Web app | Vue 3 and Nuxt | [Accepted](adr/0004-use-nuxt-for-the-web-app.md) |
| Interface components | shadcn-vue and Tailwind CSS | [Accepted](adr/0015-use-shadcn-vue.md) |
| Web hosting | Vercel | [Proposed](adr/README.md#open-decisions) |
| API | NestJS, [on Fastify](adr/0013-run-nestjs-on-fastify.md) | [Proposed](adr/0006-nestjs-is-the-only-application-api.md) as the only API |
| Login, database, file storage | Self-hosted Supabase: Auth, Postgres, Storage | [Proposed](adr/0006-nestjs-is-the-only-application-api.md) |
| Validation | Zod | [Accepted](adr/0014-validate-with-zod.md) |
| Public gateway | Envoy, behind Coolify's proxy | [Accepted](adr/0020-use-envoy-as-the-public-gateway.md) |
| Server | An existing VPS managed with Coolify | Accepted |
| API build | Railpack, run by Coolify | [Accepted](adr/0019-build-the-api-with-railpack.md) |
| API contract | OpenAPI, generated from the NestJS code | Proposed |
| Database changes | Sqitch | [Accepted](adr/0010-manage-the-database-with-sqitch.md) |
| Database queries | Kysely | [Accepted](adr/0011-query-the-database-with-kysely.md) |
| Package manager | pnpm | [Accepted](adr/0012-use-pnpm.md) |
| Planning and specifications | [OpenSpec](agents/workflow.md), with [our own workflow](agents/tooling.md#openspec) | Accepted |
| Code hosting and automated checks | GitHub, with GitHub Actions | Accepted |
| Code license | [MIT](../LICENSE) | Accepted |

## Languages

- **Everything in the repository is in English:** code, documentation, commits, specifications, agent skills and memories.
- **The interface is translated.** Brazilian Portuguese is the main language and Spanish is the second. No interface text is written directly in components.
