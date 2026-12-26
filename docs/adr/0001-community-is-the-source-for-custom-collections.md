# 0001: Community is the source for custom collections

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Several Louvor JA distros exist, and each would otherwise need its own catalog. Piano already has one, with a public API and user publishing. Its maintainers have said they intend to use Community as their store for custom collections. Earlier documents said Community should not be the authoritative catalog.

## Decision

Community is the source of truth for custom collections. Distros read from it through a public API. This covers custom collections only, not official hymnals, albums or Bible data.

Piano is the first integration. Other distros come after it works.

## Alternatives

- **Index each distro's catalog.** Easier to agree on, but quality and stability would depend on every source.
- **Host and index at the same time.** Most flexible, with the most to build and explain.

## Consequences

- The API is a core product. Breaking it breaks installed apps.
- Community needs reliable hosting and backups, because distros depend on it for discovery.
- Distros must keep local copies, so a Community outage never affects a service.
- Piano's intent is not a formal commitment. Reconsider if it does not adopt the API.
- What happens to Piano's existing collections is [open](README.md#open-decisions).
