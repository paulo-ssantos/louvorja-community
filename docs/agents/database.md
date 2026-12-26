# Database guide

How to change and query the database. [Sqitch for changes](../adr/0010-manage-the-database-with-sqitch.md) and [Kysely for queries](../adr/0011-query-the-database-with-kysely.md) are accepted, and so is [testing](#testing) against a real database. The other rules on this page are proposed. `db/` does not exist yet.

## Layout

```text
db/
  sqitch.conf
  sqitch.plan     The ordered list of changes
  deploy/         Makes the change
  revert/         Undoes it, for local work and tests
  verify/         Fails if the change is not really there
  templates/      Starting point for new changes
  tests/          Rules checked against a real database
```

Run Sqitch through a script that uses a fixed Docker image, so nobody has to install it and everyone uses the same version.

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
| Migration user | Sqitch only | Create and change application tables |
| API user | NestJS | Read and write only the tables it needs |

## Querying from the API

- Generate types from a database that Sqitch has just built. Never write table types by hand.
- Group changes that belong together in one transaction, and put the expected state in the `WHERE` clause.
- Check how many rows changed. Zero means someone else changed it first, so return a conflict.
- Large integers arrive as text. Do not convert identifiers to JavaScript numbers.
- Map each response field by name. Never return a row directly.

## Testing

Tests use the same Postgres image as production. Build it with Sqitch, run the tests, revert, build again and run them again. That proves the revert scripts work too.

CI fails if a change is missing its revert or verify script, if the plan was rewritten, or if the generated types are out of date.
