# API guide

How to build the NestJS API. Status: proposed; `apps/api` does not exist yet. Read [Principles](principles.md) first.

## Layout

```text
apps/api/
  src/
    main.ts            Starts the server
    app.module.ts      Connects features and app-wide guards
    app.setup.ts       HTTP setup shared by the server and tests
    config.ts          Reads and validates configuration
    errors.ts          Error codes and the error filter
    identity/          Token checks, @Public(), @CurrentActor()
    accounts/          Profiles, terms acceptance, trust and limits
    catalog/           Collections, songs, revisions, publishing, visibility
    song-files/        Upload intake and .slja checks
    moderation/        Reports, hiding, restoring, removal
    storage/           Reads and writes file bytes
    database/          Kysely connection and generated types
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

Illustrative, until OpenAPI replaces this table.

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

The validation examples still show class-validator. [Zod replaces it](../adr/0014-validate-with-zod.md), and the change that creates `apps/api` updates them.

Starting points, not finished code. Copy one, then remove what the feature does not need.

### Feature

A feature starts with four files: `catalog.module.ts`, `catalog.controller.ts`, `catalog.service.ts` and `catalog.dto.ts`. Add `catalog.queries.ts` only when queries make the service hard to read.

```ts
// catalog/catalog.dto.ts
import { IsInt, IsPositive } from 'class-validator';

export class PublishCollectionDto {
  @IsInt()
  @IsPositive()
  draftVersion!: number;
}

export class CollectionDetailDto {
  id!: string;
  title!: string;
  authorName!: string;
  songs!: { id: string; title: string; hasAudio: boolean }[];
}
```

```ts
// catalog/catalog.service.ts
import { Injectable } from '@nestjs/common';
import type { Actor } from '../identity/actor';
import type { CollectionDetailDto, PublishCollectionDto } from './catalog.dto';

@Injectable()
export class CatalogService {
  async getPublished(id: string): Promise<CollectionDetailDto> {
    // Read only the public revision, then map each response field by name.
    throw new Error(`Not implemented: getPublished ${id}`);
  }

  async publish(actor: Actor, id: string, input: PublishCollectionDto): Promise<void> {
    // Check owner, terms, limits, files and draft version in one transaction.
    throw new Error(`Not implemented: publish ${id} v${input.draftVersion} by ${actor.id}`);
  }
}
```

```ts
// catalog/catalog.controller.ts
import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import type { Actor } from '../identity/actor';
import { CurrentActor, Public } from '../identity/identity.decorators';
import { CollectionDetailDto, PublishCollectionDto } from './catalog.dto';
import { CatalogService } from './catalog.service';

@Controller('collections')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get(':id')
  getPublished(@Param('id', ParseUUIDPipe) id: string): Promise<CollectionDetailDto> {
    return this.catalog.getPublished(id);
  }

  @Post(':id/publish')
  @HttpCode(204)
  publish(
    @CurrentActor() actor: Actor,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: PublishCollectionDto,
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
import type { Actor } from './actor';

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
import type { Actor } from './actor';

export abstract class TokenVerifier {
  /** Checks signature, issuer, audience, expiry and subject. Throws 401 if any fails. */
  abstract verify(authorization: string | undefined): Promise<Actor>;
}
```

```ts
// identity/identity.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Actor } from './actor';
import { IS_PUBLIC } from './identity.decorators';
import { TokenVerifier } from './token-verifier';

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

The server and the HTTP tests call the same function, so tests use the real configuration.

```ts
// app.setup.ts
import { INestApplication, ValidationPipe } from '@nestjs/common';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.enableShutdownHooks();
}
```

### Tests

| File | Covers |
| --- | --- |
| `catalog.spec.ts` | Rules and mapping, without NestJS or a database |
| `catalog.integration.spec.ts` | Real Postgres: migrations, constraints, two simultaneous publishes |
| `catalog.http.spec.ts` | Real guard and validation, using `configureApp` |

Every feature with protected data tests at least: no token, an expired token, another person's collection, an unknown field, and a hidden or draft collection requested by ID.

## Keep this guide current

Update it in the change that adds or moves a feature. Remove *proposed* only for parts that exist. When real code shows a pattern better than a template here, link to the code and delete the template.
