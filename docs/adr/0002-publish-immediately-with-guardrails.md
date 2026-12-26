# 0002: Publish immediately, with guardrails

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

The catalog is only useful if people can add to it easily. One person runs the project today, so reviewing every submission by hand would become a bottleneck. An earlier proposal allowed only curators to publish.

## Decision

Any signed-in user who accepts the terms can publish, and the collection is public immediately. These guardrails must exist at launch:

- automatic file checks before publishing
- publishing limits for new accounts, relaxed as they earn trust
- reports for wrong, low-quality, off-purpose or rights-related content, which can automatically hide a collection
- public ranking and contributor recognition

## Alternatives

- **Only curators publish.** Safest, but growth depends on one person.
- **Review before publishing.** Better quality, but needs a queue and people to work through it.

## Consequences

- The catalog can grow without waiting for approval.
- Unsuitable content can be public for some time before it is reported.
- Moderation becomes a launch requirement and an ongoing responsibility.
- Reports and ranking can be abused, so both need protection.
- Reconsider review before publishing if harmful content becomes frequent.
