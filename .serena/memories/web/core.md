# Website

Decisions: 0004 (Nuxt), 0015 (shadcn-vue), 0017 (languages), 0018 (no page cache).

## shadcn-vue on Nuxt 4

- The `add` command fails with "resolvedPaths: Required" unless `apps/web/tsconfig.json` itself has `paths` for `@/*`. Nuxt 4 keeps its paths in generated files that the command does not read.
- It adds the npm package `cn`. That is the shadcn team's own, replacing `clsx` and `tailwind-merge`.
- It rewrites `package.json` and the pnpm catalog. Review the diff.
- Copied components fail `vue/require-default-prop`. The rule is off for `components/ui` only.
- `lucide-vue-next` is deprecated. Use `@lucide/vue`.

## Caching

- Never use `swr` for a page that moderation can hide. Nitro does not store a 404, so the old page kept being served for as long as it was watched.
- `isr` does nothing on a plain Node server.

## Languages

- `SiteFrame.vue` sets `<html lang>` and the language link for `app.vue` and `error.vue`. A layout outside it has no `lang`.
- Nuxt answers an unknown address with JSON unless the request accepts `text/html`. Tests must send that header.
- `/ES` works, but unknown addresses under it answer in Portuguese.
- Nuxt type checks only `tests/nuxt` by default. `nuxt.config.ts` adds `tests/`.

## Data

- Uploads go from the browser to the API. Vercel functions accept only 4.5 MB.
- Sign-in is not decided. Before choosing the Nuxt Supabase module, note that it also exposes database access and sends the refresh token to the Nuxt server. `@supabase/auth-js` alone does neither.
- Every call to `/auth/v1/` needs the header `apikey` with Supabase's public key, or the gateway answers 401.
- Building must not need a running API.
