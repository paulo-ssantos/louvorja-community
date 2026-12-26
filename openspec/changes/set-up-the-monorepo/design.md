# Design

## Context

See `proposal.md` for the motivation. Only documentation exists today. The language, frameworks, package manager and database tools are [already decided](../../../docs/tech-stack.md).


## Goals / Non-Goals

**Goals**

- A contributor with only Git, pnpm and Docker can run and check everything.
- The same command runs the checks on a laptop and in GitHub Actions.
- The website can be changed without starting the API or a database.

**Non-Goals**

- Supporting several versions of any tool.
- Production settings for the server.

## Decisions

### 1. Pin Node 26 and pnpm in `package.json`

pnpm downloads the exact Node version, so contributors do not manage one. In the test, it used 26.15.1 on a computer that had 26.14.0.

*Rejected:* Node 24, already in maintenance; a separate version file, which would repeat the same fact.

### 2. Stay on TypeScript 6

`nest build`, the Vue type checker, typed linting and the API type generator all failed on TypeScript 7.

*Rejected:* TypeScript 7 for part of the repository, because two versions would give different errors. Revisit when all four support it.

### 3. Run tasks with Turborepo

It runs independent checks at the same time and skips unchanged ones. Reasons and alternatives are in [decision 0016](../../../docs/adr/0016-run-tasks-with-turborepo.md).

### 4. Lint with ESLint and format with Prettier

*Rejected:* Biome. Its automatic fix rewrote NestJS imports so that type checks passed but the API could not start, and its Vue support is experimental.

Prettier skips Markdown, to avoid rewriting 36 existing files. No Git hooks: `pnpm check` and GitHub Actions already run the same checks.

### 5. Be strict about dependencies

- Refuse package versions published less than three days ago.
- Block install scripts unless a package is listed.
- Fail on incompatible peer versions, with each exception written down.

*Rejected:* pnpm's defaults, which would install a compromised release minutes after it is published.

*Trade-off:* an urgent security fix may need a temporary exception.

### 6. Keep the API to configuration, database and health

- A Zod schema checks the environment once, at startup.
- One Kysely connection pool, closed on shutdown. Starting the API does not require the database to be up.
- `GET /health/live` and `GET /health/ready` sit outside `/api/v1`, because they are not part of the public contract. The gateway must not expose them.

*Rejected:* a health library, for two short routes.

### 7. Let the address choose the website's language

Brazilian Portuguese has no prefix and Spanish uses `/es`, with browser detection off. See [decision 0017](../../../docs/adr/0017-the-address-decides-the-language.md).

Pages are rendered on every request, without a page cache. See [decision 0018](../../../docs/adr/0018-launch-without-a-page-cache.md).

### 8. Copy only the interface components in use

Start with the shadcn-vue button. The command needs one path setting in `apps/web/tsconfig.json`, and copied components need one lint rule turned off. It also adds the `cn` package, published by the shadcn team.

*Rejected:* adding every component at the start, because copied code is ours to maintain.

### 9. Use only Postgres locally, from Supabase's image

Auth, Storage and imgproxy join when a feature needs them. Using Supabase's image keeps extensions and permissions realistic. Production must later use the same version.

- `app_migrator` owns the `app` schema and Sqitch's records.
- `app_api` can use the schema, but cannot create or change anything in it.
- `supautils.privileged_extensions` is empty. Without it, any login could create or remove extensions in the test.
- Sqitch runs from an image fixed by its digest, so nobody installs it.

*Rejected:* the full Supabase setup, which used about 1.3 GB of memory compared with one container; the standard Postgres image, which behaves differently around permissions.

### 10. Check in GitHub Actions with two parallel jobs

| Job | Does |
| --- | --- |
| `check` | Installs once and runs `pnpm check`. It needs no database |
| `database` | Starts Postgres, deploys, verifies, reverts and deploys again, then runs `pnpm test:db` |
| `gate` | Fails unless both succeeded. The only check required to merge |

The website's tests open the built site, so its `test` task depends on its own `build`.

Tests that need Postgres have their own Turborepo task, `test:db`. It is never cached and declares `DATABASE_URL`, because Turborepo hides undeclared variables from tasks.

The workflow uses `pull_request`, read-only permissions and no secrets, so forks run exactly the same checks. Actions are pinned by commit. While there is one maintainer, merging requires `gate` but not a reviewer.

*Rejected:* one required check per job, because GitHub counts a skipped job as passed.

## Rules at Stake

| Rule | What enforces it |
| --- | --- |
| Personal data and secrets stay private | Configuration errors name a setting but never its value, health answers carry no details, the workflow has no secrets, and the history is scanned before the first push |
| The API cannot change the database's structure | A separate database user, with a test for each forbidden action |
| Hidden or removed content stays hidden | No page cache, so later features start from a safe default |

## Release and Recovery

Nothing is deployed, so there is no release order. To recover, revert the merge and delete the local database volume. From the moment this reaches `development`, the Sqitch plan only grows.

## Evidence

[`tested-setup.md`](tested-setup.md) holds the configuration that worked.

- **Ran:** the workspace, a NestJS API with Zod, and a Nuxt site with shadcn-vue and both languages, together, from a clean clone on Linux. All nine checks passed. Separately, on Supabase's Postgres image: deploy, verify, revert, deploy and verify, with every forbidden action refused to `app_api`.
- **Read:** [GitHub's rules for required checks](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks) and [events from forks](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows).
- **Not checked:** GitHub Actions, the `test:db` task, the API connected to this database, Windows, and macOS.

## Risks / Trade-offs

- **The Postgres image is a 1.7 GB download.** → Website work does not need it.
- **Windows and macOS are untested.** → Use Node scripts or Docker instead of shell features where possible, and ask the first volunteers to report problems.
- **Sqitch's plan and Git publish each author's name and email.** → The contributor guide recommends GitHub's private address.
- **The GitHub setup action for pnpm is recent.** → `pnpm/action-setup` with `actions/setup-node` is the fallback.

## Open Questions

- Which Postgres version will the server run? Coolify's Supabase template used a different version from the one tested here. If the server ends up with another one, change the local image to match and run the database tests again.
- Can Dependabot update versions kept in pnpm's catalog? If not, those few are updated by hand.
