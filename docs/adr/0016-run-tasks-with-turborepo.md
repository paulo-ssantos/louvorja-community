# 0016: Run repository tasks with Turborepo

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

The website, the API and later shared packages need the same checks, and running everything after each edit wastes time.

## Decision

Use Turborepo to run builds, checks and tests. Keep its cache on each computer, without a remote cache.

## Alternatives

- **pnpm scripts alone.** Nothing extra to install, but no cache and no order between tasks.
- **Nx.** More features, and more concepts than two apps need.

## Consequences

- Unchanged work is skipped, locally and between steps in automated checks.
- Each task must declare the environment variables and outside files it depends on, or its cached result can be wrong.
