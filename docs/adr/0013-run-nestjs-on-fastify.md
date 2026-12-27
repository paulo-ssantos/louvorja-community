# 0013: Run NestJS on Fastify

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

NestJS can run on Express, its default, or on Fastify. The API receives and sends song files that often reach 20 MB, on one small server.

## Decision

Use NestJS with its Fastify adapter.

## Alternatives

- **Express.** More examples and ready-made middleware, with lower throughput.

## Consequences

- Uploads use the helpers in NestJS's Fastify adapter, not the Express ones that many examples show. Every upload route sets its own size limit, because the default is far below a song file.
- Middleware written only for Express must be avoided. Look for a Fastify plugin first.
- HTTP tests can send requests to the application without opening a network port.
- Code outside the setup and upload layers should not depend on Fastify directly.
