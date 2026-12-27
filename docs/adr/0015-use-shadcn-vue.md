# 0015: Build the interface with shadcn-vue

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

The website needs accessible components without a generic look, maintained by one developer and volunteers.

## Decision

Use shadcn-vue with Tailwind CSS. Its command copies each component into `apps/web/app/components/ui`, where the project owns and edits it.

## Alternatives

- **Nuxt UI.** Less code to maintain, with Portuguese and Spanish text included, but its look is harder to make our own.
- **Vuetify.** Complete, with a Material look. Piano lists it, but its Nuxt module is still a release candidate.

## Consequences

- We control how every component looks and behaves, and the first version of Community already used this library.
- Copied components do not update themselves. Add only the ones a page needs.
- Text inside components, such as "Close", must be translated by us.
- Accessible behavior comes from Reka UI, which Violin also uses.
