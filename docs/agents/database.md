# Database guide

How to change and query the database. It uses [Sqitch for changes](../adr/0010-manage-the-database-with-sqitch.md) and [Kysely for queries](../adr/0011-query-the-database-with-kysely.md).

The local database, its users and an empty `app` schema exist. There are no tables yet, so [Querying from the API](#querying-from-the-api) and the rules about releases are still proposed.

## Layout

```text
db/
  compose.yml     Postgres and Sqitch, both pinned
  local.env       Local passwords and address. They protect nothing real
  bootstrap/      Creates the database users, once per server
  sqitch.conf
  sqitch.plan     The ordered list of changes
  deploy/         Makes the change
  revert/         Undoes it, for local work and tests
  verify/         Fails if the change is not really there
  templates/      Starting point for new changes
  scripts/        The commands below, and the check of the plan
  tests/          Rules checked against a real database
```

## Commands

Only Docker is needed. Sqitch runs from a fixed image. The first start downloads about 1.7 GB.

| Command | Does |
| --- | --- |
| `pnpm db:start` | Starts Postgres, creates the users, deploys and verifies every change. Safe to repeat |
| `pnpm db:stop` | Stops it and keeps the data |
| `pnpm db:reset` | Deletes the local data and builds it again |
| `pnpm db:sqitch <arguments>` | Runs Sqitch, such as `status` or `revert -y` |
| `pnpm test:db` | Runs every test that needs the database |

To add a change, run this, fill in the three new files, and run `pnpm db:start`:

```bash
pnpm db:sqitch add add_song_versions --requires create_app_schema -n "Let one song have several versions"
```

Your Git name and email go into `sqitch.plan` and become public. See [Keeping your email private](../../README.md#keeping-your-email-private).

## Writing a change

- **One purpose per change**, named for what it does, such as `add_song_versions`. List the changes it requires.
- **Deploy** runs in a transaction, with short lock and statement timeouts, so it fails quickly instead of blocking the site.
- **Revert** undoes the structure. It cannot bring back deleted data.
- **Verify** only reads, and raises an error if something is missing. It ends with `ROLLBACK`.
- Use full names such as `app.songs`. Never change Supabase's own schemas: `auth`, `storage` and others.
- Statements that cannot run in a transaction, such as `CREATE INDEX CONCURRENTLY`, go alone in their own change.

## Rules that protect real data

1. **The plan only grows.** Never edit, reorder or remove a change that reached `development`. Fix it with a new change, or with `sqitch rework` after a release tag.
2. **Add first, remove later.** During a release, the old and new API can both be running. Add the new shape in one release, move the code, and remove the old shape in a later one.
3. **Production only moves forward.** Fix a bad change with another change, never with a revert.
4. **Do not use `sqitch deploy --verify` on a live database.** A failed verify runs the revert script. Deploy first, then run `sqitch verify` separately.
5. **Merging into `main` means releasing.** Never merge a change that is not ready for production.

When two branches add changes, keep the lines already in `development` first and move yours to the end. Then rebuild the database and test again.

## Users and permissions

| Database user | Used by | May |
| --- | --- | --- |
| `app_migrator` | Sqitch only | Create and change everything in the `app` schema |
| `app_api` | NestJS | Use the schema. Each change grants it only the tables and actions it needs |

- A new function cannot be run by `app_api` until a change grants it.
- `app_api` cannot add or remove Postgres extensions, because of [a setting the real server also needs](architecture.md#supabase-services). `app_migrator` can add only those that Postgres marks as trusted, such as `citext` and `pg_trgm`.
- Studio connects as the superuser and can change anything. Do not create or change anything in `app` with it: Sqitch would not know, and other databases would not get it. If `app` needs a trusted extension, add it in a Sqitch change.

## Querying from the API

- Generate types from a database that Sqitch has just built. Never write table types by hand.
- Group changes that belong together in one transaction, and put the expected state in the `WHERE` clause.
- Check how many rows changed. Zero means someone else changed it first, so return a conflict.
- Large integers arrive as text. Do not convert identifiers to JavaScript numbers.
- Map each response field by name. Never return a row directly.

## Testing

Tests must use the same Postgres version as production: 17.12. When the server's version changes, change [`db/compose.yml`](../../db/compose.yml) too. GitHub Actions deploys, verifies, reverts and deploys again before running them, which proves the revert scripts work too.

`pnpm check` fails if a change is missing a script, or if a line of the plan that is already in `development` was edited, moved or removed. Once there are generated types, it must also fail when they are out of date.
