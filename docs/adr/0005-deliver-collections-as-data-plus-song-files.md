# 0005: Deliver collections as data plus song files

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Distros already understand `.slja`, which holds one song. No shared file format for a whole collection was found. Community also has information that an `.slja` cannot hold, such as the author's profile, a description and song order.

## Decision

The API returns structured data about collections: description, author, ordered songs and other details. Separate routes download each song's original `.slja` file and its cover.

Community does not convert songs or break them into slides for distros.

## Alternatives

- **One bundle file per collection.** Convenient by hand, but every distro would need to support a new format.
- **Break each song into lyrics, slides, timings and media.** Most flexible, but costly, and conversion could damage songs.

## Consequences

- Distros reuse the import they already have.
- They can show rich details without downloading any files.
- Downloading a whole collection takes several requests.
- A song that works in one distro may still behave differently in another.
