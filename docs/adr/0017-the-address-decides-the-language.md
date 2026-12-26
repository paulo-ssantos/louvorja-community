# 0017: The address decides the page language

- **Status:** Proposed
- **Date:** 2026-12-26

## Context

The website is in Brazilian Portuguese and Spanish, and people share its links in group chats.

## Decision

Brazilian Portuguese has no prefix and Spanish uses `/es`. The website never switches language because of browser settings.

## Alternatives

- **Detect the browser's language.** Convenient on a first visit, but the same link would open differently for different people.
- **A prefix for both languages.** Consistent, but makes the main language's links longer.

## Consequences

- A shared link always opens in the same language, and search engines see two clear versions.
- Every page needs a visible link to the other language.
- Changing this later would break shared links.
