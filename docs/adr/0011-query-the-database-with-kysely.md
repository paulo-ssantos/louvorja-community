# 0011: Query the database with Kysely

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Sqitch manages the schema but does not run the API's queries. Publishing changes several tables, and those changes must succeed or fail together. Search and lists build their filters at run time.

## Decision

Use Kysely with the `pg` driver. Generate its types from a database built by Sqitch, using `kysely-codegen`, so Sqitch stays the only source of the schema. Use written SQL through Kysely where a query is clearer that way.

## Alternatives

| Option | Why not |
| --- | --- |
| Plain SQL with `pg` | Works equally well for transactions, but nothing connects result types to the schema, and optional filters mean joining strings by hand |
| PgTyped | Generates types from SQL files, but is weaker for queries assembled at run time |
| Supabase client | Has no transactions across several calls, so publishing rules would move into database functions |
| A full ORM | Wants to own the schema, which Sqitch already does |

## Evidence

A temporary test used Sqitch 1.x, Postgres 17, Kysely 0.29 and `kysely-codegen` 0.20:

- Types were generated from the schema that Sqitch deployed.
- A misspelled column failed to compile.
- With eight simultaneous publishes of one draft, exactly one succeeded. Plain `pg` gave the same result.
- An error in the middle of a transaction undid everything.

It did not test performance or the self-hosted Supabase version.

## Consequences

- Schema changes that break a query are caught when the code is checked.
- Generated types must be refreshed with every database change, and CI must fail if they are out of date.
- Large integers arrive as text by default, so identifiers and counts need care.
- Connect to Postgres directly or through a session-mode pool. Supabase's transaction-mode pool limits prepared statements.
- Reconsider plain SQL if most queries end up written by hand anyway.

## Sources

- [Kysely: generating types](https://kysely.dev/docs/generating-types)
- [Supabase: accessing self-hosted Postgres](https://supabase.com/docs/guides/self-hosting/accessing-postgres)
- [Supabase: prepared statements and pooling](https://supabase.com/docs/guides/troubleshooting/disabling-prepared-statements-qL8lEL)
- [Transactions with the Supabase client](https://marmelab.com/blog/2025/12/08/supabase-edge-function-transaction-rls.html)
