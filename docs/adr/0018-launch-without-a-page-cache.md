# 0018: Launch without a page cache

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

Hidden songs and collections must disappear quickly. In a local test, a common Nuxt cache setting (`swr`) kept showing a removed page for as long as it was watched.

## Decision

Render public pages on every request at launch.

## Alternatives

- **Cache pages for a short time.** Faster and cheaper, but removed content stays visible for longer.
- **Cache and clear on change.** Good later, but the API must clear both languages and every collection that contains the song.

## Consequences

- Hidden content disappears on the next request.
- Public pages fail when the API is down.
- Reconsider when real traffic shows a need. Never use `swr` for pages that moderation can hide.
