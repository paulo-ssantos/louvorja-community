# Tech stack

Choices and their status: `docs/tech-stack.md`. Exact versions: root `package.json`, the catalog in `pnpm-workspace.yaml`, and each package.

## Pins with a reason

- **TypeScript 6, not 7.** On 7, `nest build`, `vue-tsc`, typescript-eslint and `openapi-typescript` all fail. Plain `tsc` passes, so it looks fine until the rest runs.
- **`@fastify/static` 10.** 11 is outside the range of NestJS 12's Fastify adapter. Needed only for Swagger UI.
- **Node 26, not 24:** 24 is in maintenance. pnpm downloads the pinned version itself.

## pnpm 12

- Keep the pnpm version in both `packageManager` and `devEngines`. Corepack reads the first; the second blocks `npm install`. Without a version in `devEngines`, pnpm ignored the pin.
- Install scripts are denied unless listed. `permissions` was tested on 12.30 and `allowBuilds` on 12.24. We use `permissions`.
- Packages newer than three days are refused, so "version not found" right after a release is expected.
- `strictPeerDependencies` needs an override for Nest CLI's `chokidar`, and later one for `openapi-typescript`, which declares TypeScript 5 only but runs on 6.
- `npm view` fails inside the repository because of `devEngines`. Run it elsewhere.

## Turborepo

- Hides undeclared environment variables from tasks. Declare them in the task's `env`.
- `nuxt typecheck` and `nuxt build` both write `.nuxt`, so the website's `typecheck` waits for its `build`.
- A `package#task` entry in `turbo.json` replaces the general one. Repeat what it still needs.

## Rejected after testing

- **Biome:** its "safe" fix turned NestJS injection imports into `import type`. Type checks passed and the API could not start. ESLint's `consistent-type-imports` without type information has the same problem.
