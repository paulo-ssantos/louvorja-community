# Tasks

## 1. Workspace

- [x] 1.1 Add the root `package.json`, `pnpm-workspace.yaml` and the lock file, with the versions in `tested-setup.md`. Check: `pnpm install --frozen-lockfile` works from a clean clone, and `npm install` stops with a clear message. Result: Both work. The clean copy installed from the lock file, and `npm install` stopped with `EBADDEVENGINES`, naming pnpm.
- [x] 1.2 Add `turbo.json`, `tsconfig.base.json`, ESLint and Prettier configuration, with Markdown ignored by Prettier. Make the website's `test` depend on its own `build`, and include a `test:db` task that is never cached and declares `DATABASE_URL`. Check: `pnpm check` runs without a database, and `pnpm format` changes no existing Markdown. Result: 12 of 12 tasks passed without a database, in 11 seconds and with nothing cached. `pnpm format` changed no Markdown.

## 2. Database

- [x] 2.1 Add `db/compose.yml` with Postgres and Sqitch, both pinned, and `scripts/db` commands to start, reset and run Sqitch. Check: from no database, one command ends with a migrated database. Result: `pnpm db:start` went from nothing to a migrated database in 10 seconds, with the image already downloaded. The scripts are in `db/scripts`, not `scripts/db` (design decision 9).
- [x] 2.2 Add the database users in `db/bootstrap/roles.sql`, run separately from the plan, with passwords from the environment. Check: running it twice succeeds. Result: Running it twice succeeded. The first version left both passwords in the Postgres log. Fixed, and the log now has neither. The image still logs its own administrator password on the first start (`docs/agents/architecture.md`).
- [x] 2.3 Add `sqitch.conf`, the change templates and the first change, `create_app_schema`. Check: deploy, verify, revert, deploy and verify all succeed. Result: All five steps succeeded. `sqitch add` also produced correct files from the templates.
- [x] 2.4 Add database tests that `app_api` cannot create, change or remove schemas, tables or extensions, or read Supabase's schemas. Check: they pass, and the extension test fails when the `supautils` setting is removed. Result: 15 tests pass. Without the `supautils` setting, the 3 extension tests failed. Without the function `REVOKE`, its test failed. Both were repeated on the final files.
- [x] 2.5 Add a check that every change has deploy, revert and verify scripts, and that the plan only grows. Check: it fails when a script is missing and when an old line is edited. Result: It failed for a missing script, an edited line, a removed line and an unknown base. It passed for a new change added at the end, and for a complete `sqitch rework`. Repeated after the last edit to the script.
- [x] 2.6 Update `docs/agents/database.md` with the real commands, users and layout, and remove *proposed* from what now exists. Check: every command in it runs as written. Result: Every command ran as written, including the example that adds a change.
- [x] 2.7 Update the `suggested_commands`, `task_completion` and `db/core` memories with the real database commands. Check: Serena's reference check passes. Result: No broken references.

## 3. API

- [x] 3.1 Create `apps/api` with NestJS 12 on Fastify, and one setup function shared by the server and the tests. Check: `pnpm --filter @lja-community/api build` passes and the server starts. Result: The build passes, and the built server started and answered.
- [x] 3.2 Validate the configuration with Zod at startup. Check: tests cover a missing and an invalid setting, and prove that the value never appears in the error. Result: Covered by `config.spec.ts` and `main.spec.ts`. No value appeared in the message, the error's details or the process output.
- [x] 3.3 Add the Kysely connection, closed on shutdown. Check: the API starts while the database is stopped, and stopping the API leaves no connection open. Result: Both confirmed, by tests and by hand: one connection open before the stop signal, none after.
- [x] 3.4 Add the liveness and readiness routes. Check: tests cover each scenario in `specs/service-health`, with the ones that need a real Postgres in `test:db`. Result: 25 tests without a database and 3 with one. With the real Postgres stopped and started, readiness went 200, 503, 200 and the same process kept running.
- [x] 3.5 Update `docs/agents/api.md` for what now exists: ES module imports, the Fastify application type, Zod instead of class-validator, the shared setup function, and where database tests go. Check: the setup and test examples match the real code, and nothing still shows class-validator. Result: The 8 examples were extracted from the guide and compiled with the final strict settings. No class-validator left.
- [x] 3.6 Limit how long the API waits for the database: 4 seconds to connect and 60 seconds for an answer. In Postgres, allow `app_api` 30 seconds for each query or idle transaction, and 40 connections. Check: a test proves that a silent connection is given up and not reused. Result: The test passes, and fails without the limit. With the real database frozen, readiness answered 503 after 60.0 seconds, liveness kept answering, and readiness was 200 again as soon as the database returned. Stopping the API while it was frozen took 0.1 seconds, or 59 with a request waiting (see Deferred in `design.md`).
- [x] 3.7 Add `railpack.json` and the `HOST` setting, and record decision 0019. Check: Railpack builds the API, and the result answers both health checks with the settings Coolify provides. Result: Built with Railpack 0.46.2 from a copy. With `HOST=0.0.0.0` and `PORT=3000` both checks answered 200, and it stopped cleanly in under a second. Not tried on the real server.

## 4. Website

- [x] 4.1 Create `apps/web` with Nuxt 4, Tailwind CSS and the shadcn-vue setup, and add the button with its command. Check: the build passes with no API running. Result: The build passes with no API. The button's command added only its two files, and the theme colors were added by hand from the official neutral theme.
- [x] 4.2 Add both languages, the home page, the language link and the translated error page. Check: tests cover each scenario in `specs/site-languages` against the built site, without JavaScript. Result: 8 tests against the built site cover every scenario. Turning on browser detection made the right one fail. The pages were also checked in a real browser.
- [x] 4.3 Add a check that both languages have the same keys. Check: it fails when a Spanish key is removed. Result: It failed and named the removed key.

## 5. Automated checks

- [x] 5.1 Add the GitHub Actions workflow with `check`, `database` and `gate`, and dependency update settings. Check: a workflow linter passes. Result: actionlint 1.7.12 and the schemas of both files report no problems. It has not run on GitHub.
- [x] 5.2 Scan the whole Git history for secrets and private references. Check: the scan reports none, and the list of commit email addresses is shown to the owner. Result: 9 commits, no secrets or private references, and one email address, which the owner chose to keep.
- [ ] 5.3 **Owner:** confirm that the existing commits may show their email address, create the public GitHub repository, push, and require `gate` on `development` and `main`. Check: a pull request passes, and one with a planted error is blocked.

## 6. Contributor guide

- [x] 6.1 Add setup steps to the root `README.md`: what to install, how to start each part, how to check, and how to keep an email private. Check: follow it from a clean clone. Result: Followed from a clean copy of the uncommitted files, because nothing is committed yet. Everything worked on Linux.
- [x] 6.2 Update `docs/agents/structure.md`, `docs/agents/workflow.md`, `docs/tech-stack.md` and `AGENTS.md` for what now exists, and mark decisions 0016, 0017 and 0018 as accepted. Check: no document still says that no apps exist, and all links work. Result: No outdated status left, and all links work. The three decisions are marked accepted.

## 7. Final checks

- [x] 7.1 From a clean clone, run `pnpm install --frozen-lockfile`, `pnpm check`, the database deploy and `pnpm test:db`. Check: all pass, with the output summarized here. Result: All passed from the same clean copy: 12 of 12 tasks, 25 API, 9 website and 15 database tests, plus 3 API tests with Postgres. The checks changed no files.
- [x] 7.2 Compare the result with every scenario in `specs/`. Check: each scenario has a test or a recorded observation. Result: Each of the 12 scenarios has a test. A reviewer broke 11 behaviors once and saw each test fail, and the last one was proven the same way when it was added. Four overlapping tests were removed after that. The tests that remain still cover every scenario and pass.
- [x] 7.3 Confirm that documents and Serena memories match what was built, including the commands in `suggested_commands` and `task_completion`. Check: no document or memory still says that no apps exist. Result: Confirmed, and Serena's reference check passes.
- [x] 7.4 Replace "the repository's check commands" in the `community` tasks template with the real commands. Check: `openspec schema validate community` passes. Result: It passes.
- [x] 7.5 Confirm that Serena finds symbols in both `apps/api` and `apps/web`, and add a language server if one is missing. Check: a symbol search returns a result in each. Result: Found in both, and in `db`. The `vue` language server covers all three, so none was added.
- [x] 7.6 Run `openspec validate set-up-the-monorepo --strict`. Check: it passes. Result: it passes.
