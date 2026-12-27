# 0006: NestJS is the only application API

- **Status:** Proposed
- **Date:** 2026-12-25

## Context

Supabase can expose the database directly to browsers. In the first version of Community, the browser uploaded a file and saved its record as two separate steps, so one could succeed without the other. Publishing now also involves limits, checks and moderation, which need one place to live.

## Decision

- NestJS handles all application reads and writes. It runs privately on the VPS, next to self-hosted Supabase.
- One gateway is the only public entry to that server. It is [Envoy](0020-use-envoy-as-the-public-gateway.md).
- Supabase handles sign-in and sessions. NestJS decides what each person may do.
- Browsers and distros never reach the database, storage or Supabase data APIs directly.

## Alternatives

- **Let the browser use Supabase directly.** Less code, but the publishing rules would be split between database policies and clients.
- **Use Nuxt's server as the backend.** One less application, but distros would depend on the website's deployment.

## Consequences

- Every rule has one owner, and the public contract stays separate from the database.
- One server is a single point of failure for the catalog.
- Self-hosting Supabase means owning its updates, backups and security.
- Song downloads may need an exception to these boundaries. That is [open](README.md#open-decisions).
