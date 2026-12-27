# Database

Guide: `docs/agents/database.md`. Decisions: 0010 (Sqitch), 0011 (Kysely). Local and server image: `supabase/postgres:17.12.0.013`. Local data created with 17.6 opens with it.

## Users

- `app_migrator` owns schema `app` and Sqitch's records. `app_api` gets access table by table.
- Roles are created once per server by a bootstrap script, outside the Sqitch plan.
- Supabase's image lets any login create or drop extensions. Start Postgres with `supautils.privileged_extensions=` (empty), and keep a test for it.
- That setting does not cover trusted extensions: `app_migrator` can add `citext` or `pg_trgm`, because it may create in the database.
- The image logs `ALTER ROLE ... PASSWORD` with the password. Set `log_statement = 'none'` in the session first, as `db/bootstrap/roles.sql` does.
- No foreign key to `auth.users`: the migration user is refused, and tests would need Auth.

## Sqitch

- `sqitch.plan` publishes each author's name and email. `db.ts` takes them from Git's settings.
- `deploy --verify` reverts on a failed verify. Keep it off, and run `verify` separately.

## Kysely types

Not set up yet. They arrive with the first table.

- `kysely-codegen --default-schema app --include-pattern "app.*"`. Without the filter, the result depends on which user runs it.
- Queries need `db.withSchema('app')`.
- `--verify` exits 1 when the committed types are out of date.

## Tests

- `db/local.env` is the only home of the local passwords and address. Existing environment variables win in tests, but not in `db.ts`.
- When tests start writing data, build one template database with Sqitch, then `CREATE DATABASE x TEMPLATE y` for each worker: about 80 ms, permissions included. The main database cannot be the template while Auth or Storage is connected.
- A rolled-back transaction cannot test two simultaneous publishes.
- Use a local port below 32768. Higher ones collide with temporary connections.
