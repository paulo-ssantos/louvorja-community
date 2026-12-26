# Tasks

## 1. Workspace

- [ ] 1.1 Add the root `package.json`, `pnpm-workspace.yaml` and the lock file, with the versions in `tested-setup.md`. Check: `pnpm install --frozen-lockfile` works from a clean clone, and `npm install` stops with a clear message.
- [ ] 1.2 Add `turbo.json`, `tsconfig.base.json`, ESLint and Prettier configuration, with Markdown ignored by Prettier. Make the website's `test` depend on its own `build`, and include a `test:db` task that is never cached and declares `DATABASE_URL`. Check: `pnpm check` runs without a database, and `pnpm format` changes no existing Markdown.

## 2. Database

- [ ] 2.1 Add `db/compose.yml` with Postgres and Sqitch, both pinned, and `scripts/db` commands to start, reset and run Sqitch. Check: from no database, one command ends with a migrated database.
- [ ] 2.2 Add the database users in `db/bootstrap/roles.sql`, run separately from the plan, with passwords from the environment. Check: running it twice succeeds.
- [ ] 2.3 Add `sqitch.conf`, the change templates and the first change, `create_app_schema`. Check: deploy, verify, revert, deploy and verify all succeed.
- [ ] 2.4 Add database tests that `app_api` cannot create, change or remove schemas, tables or extensions, or read Supabase's schemas. Check: they pass, and the extension test fails when the `supautils` setting is removed.
- [ ] 2.5 Add a check that every change has deploy, revert and verify scripts, and that the plan only grows. Check: it fails when a script is missing and when an old line is edited.
- [ ] 2.6 Update `docs/agents/database.md` with the real commands, users and layout, and remove *proposed* from what now exists. Check: every command in it runs as written.
- [ ] 2.7 Update the `suggested_commands`, `task_completion` and `db/core` memories with the real database commands. Check: Serena's reference check passes.

## 3. API

- [ ] 3.1 Create `apps/api` with NestJS 12 on Fastify, and one setup function shared by the server and the tests. Check: `pnpm --filter @lja-community/api build` passes and the server starts.
- [ ] 3.2 Validate the configuration with Zod at startup. Check: tests cover a missing and an invalid setting, and prove that the value never appears in the error.
- [ ] 3.3 Add the Kysely connection, closed on shutdown. Check: the API starts while the database is stopped, and stopping the API leaves no connection open.
- [ ] 3.4 Add the liveness and readiness routes. Check: tests cover each scenario in `specs/service-health`, with the ones that need a real Postgres in `test:db`.
- [ ] 3.5 Update `docs/agents/api.md` for what now exists: ES module imports, the Fastify application type, Zod instead of class-validator, the shared setup function, and where database tests go. Check: the setup and test examples match the real code, and nothing still shows class-validator.

## 4. Website

- [ ] 4.1 Create `apps/web` with Nuxt 4, Tailwind CSS and the shadcn-vue setup, and add the button with its command. Check: the build passes with no API running.
- [ ] 4.2 Add both languages, the home page, the language link and the translated error page. Check: tests cover each scenario in `specs/site-languages` against the built site, without JavaScript.
- [ ] 4.3 Add a check that both languages have the same keys. Check: it fails when a Spanish key is removed.

## 5. Automated checks

- [ ] 5.1 Add the GitHub Actions workflow with `check`, `database` and `gate`, and dependency update settings. Check: a workflow linter passes.
- [ ] 5.2 Scan the whole Git history for secrets and private references. Check: the scan reports none, and the list of commit email addresses is shown to the owner.
- [ ] 5.3 **Owner:** confirm that the existing commits may show their email address, create the public GitHub repository, push, and require `gate` on `development` and `main`. Check: a pull request passes, and one with a planted error is blocked.

## 6. Contributor guide

- [ ] 6.1 Add setup steps to the root `README.md`: what to install, how to start each part, how to check, and how to keep an email private. Check: follow it from a clean clone.
- [ ] 6.2 Update `docs/agents/structure.md`, `docs/agents/workflow.md`, `docs/tech-stack.md` and `AGENTS.md` for what now exists, and mark decisions 0016, 0017 and 0018 as accepted. Check: no document still says that no apps exist, and all links work.

## 7. Final checks

- [ ] 7.1 From a clean clone, run `pnpm install --frozen-lockfile`, `pnpm check`, the database deploy and `pnpm test:db`. Check: all pass, with the output summarized here.
- [ ] 7.2 Compare the result with every scenario in `specs/`. Check: each scenario has a test or a recorded observation.
- [ ] 7.3 Confirm that documents and Serena memories match what was built, including the commands in `suggested_commands` and `task_completion`. Check: no document or memory still says that no apps exist.
- [ ] 7.4 Replace "the repository's check commands" in the `community` tasks template with the real commands. Check: `openspec schema validate community` passes.
- [ ] 7.5 Confirm that Serena finds symbols in both `apps/api` and `apps/web`, and add a language server if one is missing. Check: a symbol search returns a result in each.
- [ ] 7.6 Run `openspec validate set-up-the-monorepo --strict`. Check: it passes.
