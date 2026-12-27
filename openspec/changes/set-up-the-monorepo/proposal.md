# Proposal

## Why

The project has decisions and documentation, but nothing runs. Before building sign-in or the song catalog, contributors need one repository where the website, the API and the database start the same way for everyone, and where every change is checked automatically.

## What Changes

- Add a pnpm and Turborepo workspace with fixed tool versions and one command that runs the checks.
- Add `apps/api`: a NestJS API on Fastify that validates its configuration, connects to Postgres and reports its health.
- Add `apps/web`: a Nuxt website with one translated page in Brazilian Portuguese and Spanish, and its first shadcn-vue component.
- Add `db`: Sqitch in a fixed Docker image, a local Postgres, two database users and a first change that creates an empty application schema.
- Let Railpack build the API, so Coolify can run it later.
- Add GitHub Actions checks that work for volunteers' forks without secrets.
- Add setup instructions for contributors.

## Out of Scope

- **Sign-in and accounts:** the next change. They need an identity table and a decision on sign-in methods.
- **Songs and collections:** they depend on product questions that are still open.
- **The published API description and `packages/api-contracts`:** there is no public route to describe yet. They arrive with sign-in.
- **Generated database types:** there are no tables yet. They arrive with the first table.
- **Deployment, Supabase Auth and Storage:** Supabase is not installed on the server yet. This change only proves that the API can be built and started the way Coolify will do it.

## Who Notices

| Who | What changes for them |
| --- | --- |
| Contributors | They can run and check the whole project with Git, pnpm and Docker |

Nothing is deployed, so visitors, authors, moderators and distros notice nothing yet.

## Capabilities

### New Capabilities

- `service-health`: how operators and automated tools learn whether the API is running and can reach its database.
- `site-languages`: how visitors read the website in Brazilian Portuguese or Spanish, and how each address maps to a language.

### Modified Capabilities

None.

## Impact

| Area | Effect |
| --- | --- |
| `apps/web` | New, with one page |
| `apps/api` | New, with private health routes only |
| `db` | New. Creates an empty schema on local and test databases |
| Public API | None |
| Documents and memories | Contributor steps in `README.md`. Structure, database, API and workflow guides describe what now exists. Command and completion memories gain the real commands |

## Decisions

- **Relies on:** [Nuxt](../../../docs/adr/0004-use-nuxt-for-the-web-app.md), [Sqitch](../../../docs/adr/0010-manage-the-database-with-sqitch.md), [Kysely](../../../docs/adr/0011-query-the-database-with-kysely.md), [pnpm](../../../docs/adr/0012-use-pnpm.md), [Fastify](../../../docs/adr/0013-run-nestjs-on-fastify.md), [Zod](../../../docs/adr/0014-validate-with-zod.md) and [shadcn-vue](../../../docs/adr/0015-use-shadcn-vue.md).
- **Accepts if approved:** [Turborepo](../../../docs/adr/0016-run-tasks-with-turborepo.md), [the address decides the language](../../../docs/adr/0017-the-address-decides-the-language.md), [no page cache at launch](../../../docs/adr/0018-launch-without-a-page-cache.md), [Railpack and Coolify for the API](../../../docs/adr/0019-build-the-api-with-railpack.md), and the numbered choices in `design.md`.
- **Open decisions it needs:** none.

## Risk

Low. Nothing is deployed and there is no user data, so any part can still be replaced.
