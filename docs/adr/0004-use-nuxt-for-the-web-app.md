# 0004: Use Nuxt for the web app

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Collection pages are shared as links and must be readable by search engines and chat previews, so they need to be rendered on the server. The project also needs volunteers.

## Decision

Build the web app with Vue 3 and Nuxt.

## Alternatives

- **React and Next.js.** Equally capable, with a larger pool of developers and close Vercel support.

## Consequences

- Piano and Violin both use Vue, so their contributors can help with less to learn.
- The first version of Community used Nuxt, so its lessons on user experience still apply.
- Distros are not affected. They depend only on the API.
- Reconsider only if Nuxt cannot render public pages reliably on the chosen host.
