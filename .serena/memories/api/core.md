# API

Guide: `docs/agents/api.md`. Decisions: 0006, 0013 (Fastify), 0014 (Zod). Found with NestJS 12.7 in throwaway tests, without real Supabase.

## Setup

- NestJS 12 is ES modules only. Relative imports end in `.js`. Do not copy CommonJS configuration from older projects.
- Vitest runs constructor injection without an extra compiler plugin.
- Zod is supported directly: `@Body({ schema })`, `StandardSchemaValidationPipe`, `@ApiResponse({ standardSchema })`. `nestjs-zod` is unnecessary. The pipe's default error says only "Bad Request Exception", so give it an `exceptionFactory`.
- Errors in malformed URLs such as `/%zz` skip the error filter. Use the adapter's `frameworkErrors` option.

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

- Supabase's own anon and service keys are signed with the same key as user tokens. Check `aud`, `role = authenticated`, a UUID `sub` and not anonymous, not only the signature.
- If signing keys cannot be fetched, answer 503. A 401 would look like everyone being signed out.

## Behind the gateway

- Set `trustProxy` to the gateway's exact network, never `true`.
- Rate limits by IP group a whole church, or all of the website's server rendering, as one client.
