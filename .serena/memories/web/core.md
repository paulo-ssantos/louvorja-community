# Website

Accepted: 0004 (Nuxt), 0015 (shadcn-vue). Proposed: 0017 (languages), 0018 (no page cache). The behaviors below were seen in tests.

## shadcn-vue on Nuxt 4

- The `add` command fails with "resolvedPaths: Required" unless `apps/web/tsconfig.json` itself has `paths` for `@/*`. Nuxt 4 keeps its paths in generated files that the command does not read.
- It adds the npm package `cn`. That is the shadcn team's own, replacing `clsx` and `tailwind-merge`.
- It rewrites `package.json` and the pnpm catalog. Review the diff.
- Copied components fail `vue/require-default-prop`. Turn the rule off for `components/ui` only.
- `lucide-vue-next` is deprecated. Use `@lucide/vue`.

## Caching

- Never use `swr` for a page that moderation can hide. Nitro does not store a 404, so the old page kept being served for as long as it was watched.
- `isr` does nothing on a plain Node server.

## Languages

- Pages need `useLocaleHead` for `<html lang>`. Error pages and browser-only pages had no `lang` until it was added explicitly.

## Data

- Uploads go from the browser to the API. Vercel functions accept only 4.5 MB.
- Sign-in is not decided. Before choosing the Nuxt Supabase module, note that it also exposes database access and sends the refresh token to the Nuxt server. `@supabase/auth-js` alone does neither.
- Building must not need a running API.
