# Database

Guide: `docs/agents/database.md`. Accepted: 0010 (Sqitch), 0011 (Kysely). The users and settings below are proposed, and worked on `supabase/postgres:17.6.1.136`.

## Users

- `app_migrator` owns schema `app` and Sqitch's records. `app_api` gets access table by table.
- Roles are created once per server by a bootstrap script, outside the Sqitch plan.
- Supabase's image lets any login create or drop extensions. Start Postgres with `supautils.privileged_extensions=` (empty), and keep a test for it.
- No foreign key to `auth.users`: the migration user is refused, and tests would need Auth.

## Sqitch

- `sqitch.plan` publishes each author's name and email. Use GitHub's private address.
- `deploy --verify` reverts on a failed verify. Keep it off, and run `verify` separately.

## Kysely types

- `kysely-codegen --default-schema app --include-pattern "app.*"`. Without the filter, the result depends on which user runs it.
- Queries need `db.withSchema('app')`.
- `--verify` exits 1 when the committed types are out of date.

## Tests

- Build one template database with Sqitch, then `CREATE DATABASE x TEMPLATE y` for each worker: about 80 ms, permissions included. The main database cannot be the template while Auth or Storage is connected.
- A rolled-back transaction cannot test two simultaneous publishes.
- Use a local port below 32768. Higher ones collide with temporary connections.
