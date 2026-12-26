# 0010: Manage the database with Sqitch

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

The project uses Postgres features such as constraints, separate database users and Supabase's own schemas. Changes must be reviewable, repeatable and safe while the previous version of the API is still running. The project owner already runs Sqitch in another production monorepo.

## Decision

Sqitch owns every change to the application's schema. Changes are plain SQL in `db/`, each with a deploy, revert and verify script. Nothing else creates or alters application tables. The [Database guide](../agents/database.md) has the rules.

## Alternatives

- **Migrations from an ORM.** Convenient for simple tables, but the ORM's model competes with the real schema.
- **Supabase CLI migrations.** Closer to Supabase, with less support for dependencies between changes and for verifying them.

## Consequences

- Contributors need to write SQL, and Docker to run Sqitch without installing it.
- Reviewers see exactly what will run.
- The API needs a separate way to query the database. See [0011](0011-query-the-database-with-kysely.md).
