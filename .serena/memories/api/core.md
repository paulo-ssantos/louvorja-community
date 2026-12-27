# API

Guide: `docs/agents/api.md`. Decisions: 0006, 0013 (Fastify), 0014 (Zod). Found with NestJS 12.7, without real Supabase.

## Setup

- NestJS 12 is ES modules only. Relative imports end in `.js`. Do not copy CommonJS configuration from older projects.
- Vitest runs constructor injection without an extra compiler plugin.
- Zod is supported directly: `@Body({ schema })`, `StandardSchemaValidationPipe`, `@ApiResponse({ standardSchema })`. `nestjs-zod` is unnecessary. The pipe's default response names the wrong fields, but its `error.message` is only "Bad Request Exception", so a filter that sends the message needs an `exceptionFactory`.
- Errors in malformed URLs such as `/%zz` skip the error filter. Use the adapter's `frameworkErrors` option.

## Database connection

- Keep both error listeners in `database.ts`. The pool drops its own while a connection is in use, so losing the database mid-query would stop the process.
- A frozen database never closes its connection. The socket limit in `database.ts` does. Do not replace it with the driver's `query_timeout`, which returns the dead connection to the pool.
- Log database errors with `errorCode()`. Their messages can contain addresses and paths.

## Deployment with Railpack

Decision 0019. In production in Coolify since 2026-12-27.

- Set `HOST=0.0.0.0` and `PORT=3000`. Without `HOST`, the container starts but nothing can reach it.
- Coolify copies every new setting to its pull request previews, `DATABASE_URL` included. Delete the copies: this repository is public, and a preview runs a stranger's code.
- The API needs the network alias `community-api`. A fixed container name also works, but Coolify then stops the old version before starting the new one.
- Railpack's own guess builds the whole repository and finds no start command. `railpack.json` points both at the API.
- Keep commands in `railpack.json`. Coolify has an open report (13052) that a start command changed in its dashboard is ignored.
- Try it with `railpack prepare . --plan-out <file>`, then `docker buildx build` with `ghcr.io/railwayapp/railpack-frontend` as `BUILDKIT_SYNTAX`.

## OpenAPI

- Generate from the built app in preview mode. It needs no database or environment.
- Response schemas come out with `additionalProperties: false`, which tells old distros that a new field is invalid. Remove it from the finished document.

## Uploads

- Use `FileInterceptor` and `diskStorage` from `@nestjs/platform-fastify`, not the Express versions.
- Always set `fileSize` on the route. Without it, Fastify's 1 MiB limit answers 413.
- The temporary folder must be on a real disk. `/tmp` can be memory.
- A cancelled upload is not a server error. Do not log it as a 500.
- Storage downloads: `.download().asStream()`. Plain `download()` loads the whole file into memory.

## Tokens

- Accept only `ES256`. On our server, Supabase's own anon and service keys use the shared secret (`HS256`), and a default setup signs them with the same key as people's tokens. So also check `aud`, `role = authenticated`, a UUID `sub` and not anonymous, not only the signature.
- If signing keys cannot be fetched, answer 503. A 401 would look like everyone being signed out.

## Behind the gateway

- Set `trustProxy` to the gateway's exact network, never `true`.
- Requests pass two proxies, Coolify's and Envoy. `x-forwarded-proto` arrives as `http` even for HTTPS visitors, so do not build links from it.
- Rate limits by IP group a whole church, or all of the website's server rendering, as one client.
