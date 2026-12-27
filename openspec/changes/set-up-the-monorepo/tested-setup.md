# Tested setup

Configuration that worked in throwaway projects on Linux, on 2026-12-26. It is a starting point for the tasks, not finished code. The repository's own files replaced it, and differ in places.

**Tried together:** the workspace, API and website files below. A clean install, lint, type checks, tests, build and format check passed, and both languages rendered without JavaScript. The API used Zod for request validation.

**Tried separately:** the database files. Deploy, verify, revert, deploy and verify passed on the Supabase image, and `app_api` was refused every change it attempted.

**Not tried:** GitHub Actions, a `test:db` task, the API connected to this database, Windows, macOS, and the names changed here from the throwaway versions.

## Workspace

### `package.json`

```json
{
  "name": "louvorja-community",
  "private": true,
  "license": "MIT",
  "type": "module",
  "packageManager": "pnpm@12.30.1",
  "engines": {
    "node": "26.x"
  },
  "devEngines": {
    "packageManager": {
      "name": "pnpm",
      "version": "12.30.1",
      "onFail": "download"
    },
    "runtime": {
      "name": "node",
      "version": "26.15.1",
      "onFail": "download"
    }
  },
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "check": "turbo run lint typecheck test build //#format:check",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  },
  "devDependencies": {
    "@nuxt/eslint-config": "1.17.0",
    "eslint": "10.17.0",
    "eslint-config-prettier": "10.2.0",
    "prettier": "3.10.3",
    "turbo": "2.11.17",
    "typescript": "catalog:",
    "typescript-eslint": "8.77.0"
  }
}
```

### `pnpm-workspace.yaml`

```yaml
packages:
  - apps/*
  - packages/*

catalogMode: strict
catalog:
  '@lucide/vue': ^1.0.0
  '@types/node': 26.6.12
  cn: ^0.5.2
  reka-ui: ^2.11.0
  typescript: 6.0.3
  vitest: 5.1.2

minimumReleaseAge: 4320
trustPolicy: no-downgrade
strictPeerDependencies: true
overrides:
  '@angular-devkit/core>chokidar:peer': ^5.0.0 || ^6.0.0

permissions:
  '@scarf/scarf': { build: false }
  esbuild: { build: false }
skills:
  dirs: []
```

### `turbo.json`

```json
{
  "$schema": "https://turborepo.dev/schema.json",
  "globalDependencies": [
    "tsconfig.base.json"
  ],
  "tasks": {
    "dev": {
      "cache": false,
      "persistent": true
    },
    "build": {
      "dependsOn": [
        "^build"
      ],
      "outputs": [
        "dist/**",
        ".output/**"
      ]
    },
    "lint": {
      "inputs": [
        "$TURBO_DEFAULT$",
        "$TURBO_ROOT$/eslint.config.mjs"
      ]
    },
    "typecheck": {},
    "test": {},
    "//#format:check": {}
  }
}
```

### `tsconfig.base.json`

```json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "types": ["node"]
  }
}
```

### `eslint.config.mjs`

```js
import { createConfigForNuxt } from '@nuxt/eslint-config';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

const web = await createConfigForNuxt({
  dirs: { root: ['apps/web'], src: ['apps/web/app'] },
}).toConfigs();

export default defineConfig(
  globalIgnores(['**/dist/', '**/.nuxt/', '**/.output/']),
  { files: ['apps/web/**/*.{ts,vue}'], extends: [web] },
  {
    files: ['apps/web/app/components/ui/**/*.vue'],
    rules: { 'vue/require-default-prop': 'off' },
  },
  {
    files: ['apps/api/**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  prettier,
);
```

The tested project also had `@nestjs/swagger`, which was removed from these files afterwards because this change does not need it. `@scarf/scarf` came with it.

## API

### `apps/api/package.json`

```json
{
  "name": "@lja-community/api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "node dist/main.js",
    "lint": "eslint . --max-warnings 0",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@nestjs/common": "12.7.6",
    "@nestjs/core": "12.7.6",
    "@nestjs/platform-fastify": "12.7.6",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2",
    "zod": "4.6.7",
    "kysely": "0.29.10",
    "pg": "8.23.1"
  },
  "devDependencies": {
    "@nestjs/cli": "12.1.0",
    "@nestjs/testing": "12.7.6",
    "@types/node": "catalog:",
    "typescript": "catalog:",
    "vitest": "catalog:"
  }
}
```

### `apps/api/tsconfig.json`

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "strictPropertyInitialization": false,
    "sourceMap": true,
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["src", "vitest.config.ts"]
}
```

`kysely` and `pg` were tried in a different project from the rest of this file.

## Website

### `apps/web/package.json`

```json
{
  "name": "@lja-community/web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "nuxt dev",
    "build": "nuxt build",
    "lint": "eslint . --max-warnings 0",
    "typecheck": "nuxt typecheck",
    "test": "vitest run"
  },
  "dependencies": {
    "@lucide/vue": "catalog:",
    "@nuxtjs/i18n": "10.8.0",
    "@tailwindcss/vite": "4.3.5",
    "class-variance-authority": "0.7.1",
    "cn": "catalog:",
    "nuxt": "4.7.1",
    "reka-ui": "catalog:",
    "shadcn-nuxt": "2.9.0",
    "tailwindcss": "4.3.5",
    "tw-animate-css": "^1.4.0",
    "vue": "3.5.48",
    "vue-router": "^5.5.3"
  },
  "devDependencies": {
    "@types/node": "catalog:",
    "typescript": "catalog:",
    "vitest": "catalog:",
    "vue-tsc": "3.4.4"
  }
}
```

### `apps/web/nuxt.config.ts`

```ts
import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['shadcn-nuxt', '@nuxtjs/i18n'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  shadcn: { prefix: '', componentDir: '@/components/ui' },
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'pt-BR',
    detectBrowserLanguage: false,
    locales: [
      { code: 'pt-BR', language: 'pt-BR', file: 'pt-BR.json' },
      { code: 'es', language: 'es', file: 'es.json' },
    ],
  },
  typescript: { strict: true },
  telemetry: false,
});
```

### `apps/web/tsconfig.json`

```json
{
  "files": [],
  "references": [
    {
      "path": "./.nuxt/tsconfig.app.json"
    },
    {
      "path": "./.nuxt/tsconfig.server.json"
    },
    {
      "path": "./.nuxt/tsconfig.shared.json"
    },
    {
      "path": "./.nuxt/tsconfig.node.json"
    }
  ],
  "compilerOptions": {
    "paths": {
      "@/*": ["./app/*"]
    }
  }
}
```

### `apps/web/components.json`

```json
{
  "$schema": "https://shadcn-vue.com/schema.json",
  "style": "new-york",
  "typescript": true,
  "tailwind": {
    "config": "",
    "css": "app/assets/css/main.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "composables": "@/composables",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib"
  },
  "iconLibrary": "lucide"
}
```

Without `paths` in `tsconfig.json`, the shadcn-vue command fails with "resolvedPaths: Required". Add components with `pnpm dlx shadcn-vue@2.9.0 add button`.

## Database

### `db/compose.yml`

```yaml
name: lja-community
services:
  db:
    image: supabase/postgres:17.6.1.136
    ports: ["127.0.0.1:15432:5432"]
    environment: {POSTGRES_PASSWORD: local-only}
    volumes: [db-data:/var/lib/postgresql/data, db-config:/etc/postgresql-custom]
    command: [postgres, -c, config_file=/etc/postgresql/postgresql.conf, -c, supautils.privileged_extensions=]
    healthcheck: {test: [CMD, pg_isready, -U, postgres, -h, localhost], interval: 2s, retries: 60}
  sqitch:
    image: sqitch/sqitch@sha256:e0934eab9f7dd00c7467361e09970a553c10d971155e10ef2c3410242eb95dbc
    profiles: [tools]
    depends_on: {db: {condition: service_healthy}}
    working_dir: /repo
    volumes: [".:/repo"]
    environment:
      HOME: /tmp
      SQITCH_TARGET: ${SQITCH_TARGET:-db:pg://app_migrator@db/postgres}
      SQITCH_PASSWORD: ${SQITCH_PASSWORD:-mig-local}
      SQITCH_FULLNAME: ${SQITCH_FULLNAME:-Local}
      SQITCH_EMAIL: ${SQITCH_EMAIL:-local@example.invalid}
volumes: {db-data: {}, db-config: {}}
```

### `db/bootstrap/roles.sql`

```sql
-- Run once per server as the "postgres" user. Safe to run again.
\set ON_ERROR_STOP on
SELECT 'CREATE ROLE app_migrator LOGIN NOINHERIT' WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_migrator') \gexec
SELECT 'CREATE ROLE app_api LOGIN NOINHERIT' WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_api') \gexec
ALTER ROLE app_migrator PASSWORD :'migrator_password';
ALTER ROLE app_api PASSWORD :'api_password' CONNECTION LIMIT 20;
ALTER ROLE app_api SET statement_timeout = '15s';
ALTER ROLE app_api SET idle_in_transaction_session_timeout = '15s';
SELECT format('GRANT CONNECT, CREATE ON DATABASE %I TO app_migrator', current_database()) \gexec
SELECT format('GRANT CONNECT ON DATABASE %I TO app_api', current_database()) \gexec
```

### `db/sqitch.conf`

```ini
[core]
	engine = pg
	plan_file = sqitch.plan
	top_dir = .
[engine "pg"]
	registry = sqitch
[deploy]
	verify = false
	mode = change
[add]
	template_directory = templates
```

### `db/deploy/create_app_schema.sql`

```sql
-- Deploy louvorja_community:create_app_schema

BEGIN;

SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '60s';

CREATE SCHEMA app;
COMMENT ON SCHEMA app IS 'Louvor JA Community application data. Changed only by Sqitch.';

REVOKE ALL ON SCHEMA app FROM PUBLIC;
GRANT USAGE ON SCHEMA app TO app_api;

ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

COMMIT;
```

### `db/verify/create_app_schema.sql`

```sql
-- Verify louvorja_community:create_app_schema

BEGIN;

DO $$
BEGIN
  ASSERT has_schema_privilege('app_api', 'app', 'USAGE'), 'app_api cannot use schema app';
  ASSERT NOT has_schema_privilege('app_api', 'app', 'CREATE'), 'app_api can create in schema app';
  ASSERT (SELECT nspowner = 'app_migrator'::regrole FROM pg_namespace WHERE nspname = 'app'), 'wrong owner of schema app';
END
$$;

ROLLBACK;
```

### `db/revert/create_app_schema.sql`

```sql
-- Revert louvorja_community:create_app_schema (local work and tests only)

BEGIN;

SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '60s';

ALTER DEFAULT PRIVILEGES GRANT EXECUTE ON FUNCTIONS TO PUBLIC;
DROP SCHEMA app;

COMMIT;
```

The passwords are for a local database only. Keep the local port below 32768, because a higher one collided with temporary connections. Sqitch runs with `docker compose run --rm --user "$(id -u):$(id -g)" sqitch deploy`.

For later changes: once tests write data, build one template database with Sqitch and copy it with `CREATE DATABASE ... TEMPLATE`. Each copy took about 80 ms.
