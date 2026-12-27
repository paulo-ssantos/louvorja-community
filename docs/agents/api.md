# API guide

How to build the NestJS API. Read [Principles](principles.md) first.

The setup, configuration, database connection and health checks exist. Features, sign-in and the error format below are proposed.

## Layout

```text
apps/api/
  src/
    main.ts            Starts the server
    app.module.ts      Connects features and app-wide guards
    app.setup.ts       HTTP setup shared by the server and tests
    config.ts          Reads and validates configuration
    database/          Kysely connection. Generated types come with the first table
    health/            Liveness and readiness, outside the public contract

    Planned:
    errors.ts          Error codes and the error filter
    identity/          Token checks, @Public(), @CurrentActor()
    accounts/          Profiles, terms acceptance, trust and limits
    catalog/           Collections, songs, revisions, publishing, visibility
    song-files/        Upload intake and .slja checks
    moderation/        Reports, hiding, restoring, removal
    storage/           Reads and writes file bytes
```

Database changes live in `db/`, not here. See the [Database guide](database.md).

Where ranking lives depends on [what it measures](../adr/README.md#open-decisions).

## Which feature may call which

```text
moderation ──► catalog ──► accounts
                  │
                  └──► song-files ──► storage
```

- Import the other feature's module and call a public method on its service. Never query its tables.
- Keep the arrows pointing one way. If two features need each other, one rule is in the wrong place.
- `identity`, `storage` and `database` never import features.

## Routes

`GET /health/live` and `GET /health/ready` exist. They are for our own tools, so the gateway must not expose them.

The rest is illustrative, until OpenAPI replaces this table.

| Route | Access |
| --- | --- |
| `GET /api/v1/collections` | Public |
| `GET /api/v1/collections/:id` | Public |
| `GET /api/v1/songs/:id` | Public |
| `GET /api/v1/songs/:id/cover` | Public, if the song is visible |
| `GET /api/v1/song-versions/:id/file` | Public, if the song is visible |
| `POST /api/v1/collections/:id/publish` | The author |
| `POST /api/v1/songs/:id/publish` | The author |
| `POST /api/v1/collections/:id/reports` | Signed in |
| `POST /api/v1/songs/:id/reports` | Signed in |

## Templates

Starting points, not finished code. Copy one, then remove what the feature does not need.

- **The API is ES modules only.** Relative imports end in `.js`.
- **Never use `import type` for a class that NestJS injects.** Type checks pass, and the API then fails to start.
- **Import Fastify types from `@nestjs/platform-fastify`.** Express is not installed.

### Feature

A feature starts with four files: `catalog.module.ts`, `catalog.controller.ts`, `catalog.service.ts` and `catalog.schema.ts`, which holds the [Zod](../adr/0014-validate-with-zod.md) schemas and their types. Add `catalog.queries.ts` only when queries make the service hard to read.

```ts
// catalog/catalog.schema.ts
import { z } from 'zod';

export const publishCollection = z.strictObject({
  draftVersion: z.int().positive(),
});
export type PublishCollection = z.infer<typeof publishCollection>;

export const collectionDetail = z.object({
  id: z.uuid(),
  title: z.string(),
  authorName: z.string(),
  songs: z.array(z.object({ id: z.uuid(), title: z.string(), hasAudio: z.boolean() })),
});
export type CollectionDetail = z.infer<typeof collectionDetail>;
```

```ts
// catalog/catalog.service.ts
import { Injectable } from '@nestjs/common';
import type { Actor } from '../identity/actor.js';
import type { CollectionDetail, PublishCollection } from './catalog.schema.js';

@Injectable()
export class CatalogService {
  async getPublished(id: string): Promise<CollectionDetail> {
    // Read only the public revision, then map each response field by name.
    throw new Error(`Not implemented: getPublished ${id}`);
  }

  async publish(actor: Actor, id: string, input: PublishCollection): Promise<void> {
    // Check owner, terms, limits, files and draft version in one transaction.
    throw new Error(`Not implemented: publish ${id} v${input.draftVersion} by ${actor.id}`);
  }
}
```

```ts
// catalog/catalog.controller.ts
import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import type { Actor } from '../identity/actor.js';
import { CurrentActor, Public } from '../identity/identity.decorators.js';
import { type CollectionDetail, type PublishCollection, publishCollection } from './catalog.schema.js';
import { CatalogService } from './catalog.service.js';

@Controller('collections')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get(':id')
  getPublished(@Param('id', ParseUUIDPipe) id: string): Promise<CollectionDetail> {
    return this.catalog.getPublished(id);
  }

  @Post(':id/publish')
  @HttpCode(204)
  publish(
    @CurrentActor() actor: Actor,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: publishCollection }) input: PublishCollection,
  ): Promise<void> {
    return this.catalog.publish(actor, id, input);
  }
}
```

### Identity

The guard applies to every route. `@Public()` is the only way to open one.

```ts
// identity/actor.ts
export interface Actor {
  id: string;
}
```

```ts
// identity/identity.decorators.ts
import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Actor } from './actor.js';

export const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const CurrentActor = createParamDecorator((_: unknown, context: ExecutionContext): Actor => {
  const { actor } = context.switchToHttp().getRequest<{ actor?: Actor }>();
  if (!actor) throw new Error('@CurrentActor() was used on a public route');
  return actor;
});
```

```ts
// identity/token-verifier.ts
import type { Actor } from './actor.js';

export abstract class TokenVerifier {
  /** Checks signature, issuer, audience, expiry and subject. Throws 401 if any fails. */
  abstract verify(authorization: string | undefined): Promise<Actor>;
}
```

```ts
// identity/identity.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Actor } from './actor.js';
import { IS_PUBLIC } from './identity.decorators.js';
import { TokenVerifier } from './token-verifier.js';

interface IncomingRequest {
  headers: { authorization?: string };
  actor?: Actor;
}

@Injectable()
export class IdentityGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenVerifier,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<IncomingRequest>();
    request.actor = await this.tokens.verify(request.headers.authorization);
    return true;
  }
}
```

Register it in `app.module.ts` with `{ provide: APP_GUARD, useClass: IdentityGuard }`.

### Errors

Services throw an `AppError` with a stable code. One filter turns every error into the same response and hides unexpected details. Clients rely on `code`, never on `message`.

```json
{ "code": "PUBLISH_CONFLICT", "message": "This draft changed. Review it and try again.", "requestId": "..." }
```

```ts
// errors.ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

const statusByCode = {
  COLLECTION_NOT_FOUND: HttpStatus.NOT_FOUND,
  PUBLISH_CONFLICT: HttpStatus.CONFLICT,
  PUBLISH_LIMIT_REACHED: HttpStatus.FORBIDDEN,
  TERMS_NOT_ACCEPTED: HttpStatus.FORBIDDEN,
} as const;

export type ErrorCode = keyof typeof statusByCode;

export class AppError extends Error {
  readonly status: HttpStatus;

  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.status = statusByCode[code];
  }
}

function describe(error: unknown): { status: number; code: string; message: string } {
  if (error instanceof AppError) return error;
  if (error instanceof HttpException) {
    const status = error.getStatus();
    return { status, code: HttpStatus[status] ?? 'REQUEST_FAILED', message: error.message };
  }
  return { status: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong.' };
}

@Catch()
export class ErrorFilter implements ExceptionFilter {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(error: unknown, host: ArgumentsHost): void {
    const { status, code, message } = describe(error);
    const response = host.switchToHttp().getResponse<unknown>();
    this.adapterHost.httpAdapter.reply(response, { code, message }, status);
  }
}
```

Register it in `app.module.ts` with `{ provide: APP_FILTER, useClass: ErrorFilter }`. Still to add: `requestId`, logging of unexpected errors, and which fields failed validation.

### App setup

The server and the HTTP tests call the same function, [`configureApp`](../../apps/api/src/app.setup.ts), so tests use the real setup. `AppModule.register(config)` receives the configuration that [`loadConfig`](../../apps/api/src/config.ts) has already checked.

The first route with a body also adds the validation pipe to `configureApp`. By default the pipe lists the wrong fields in its response, but `ErrorFilter` above sends only `error.message`, which does not name them. Give the pipe an `exceptionFactory` that throws an error the filter can describe:

```ts
app.useGlobalPipes(new StandardSchemaValidationPipe({ exceptionFactory }));
```

### Settings

| Setting | Meaning | On the server |
| --- | --- | --- |
| `DATABASE_URL` | Required. Must include a server name | Set it in Coolify |
| `HOST` | The address to listen on. The default, `localhost`, accepts only this computer | `0.0.0.0` |
| `PORT` | 3001 by default | `3000`, where the gateway looks for it |

On the server, the API has no address of its own: only the gateway reaches it. In Coolify, choose the Railpack build pack, keep the base directory at `/`, and use `/health/ready` as the health check, so a version that cannot reach the database never replaces a working one. The commands are in [`railpack.json`](../../railpack.json) ([decision 0019](../adr/0019-build-the-api-with-railpack.md)).

Time limits for the database are in [`database.ts`](../../apps/api/src/database/database.ts) and, for Postgres itself, in [`roles.sql`](../../db/bootstrap/roles.sql). Keep the first longer than the second, so Postgres normally stops a slow query and the connection survives.

### Tests

[`startApp`](../../apps/api/src/app.testing.ts) starts the real application for a test, without opening a port.

| File | Covers | Runs in |
| --- | --- | --- |
| `catalog.spec.ts` | Rules, mapping, the real guard and validation, without a database | `pnpm check` |
| `catalog.db.spec.ts` | Real Postgres: queries, constraints, two simultaneous publishes | `pnpm test:db` |

For a full example of each, see [`health.spec.ts`](../../apps/api/src/health/health.spec.ts) and [`health.db.spec.ts`](../../apps/api/src/health/health.db.spec.ts). The tests read the local database's address from `db/local.env`.

Every feature with protected data tests at least: no token, an expired token, another person's collection, an unknown field, and a hidden or draft collection requested by ID.

## Keep this guide current

Update it in the change that adds or moves a feature. Remove *proposed* only for parts that exist. When real code shows a pattern better than a template here, link to the code and delete the template.
