# 0007: Songs stand alone, and collections refer to them

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Someone may want to share a single song, and the same song can belong to several collections. It was unclear whether sharing one song meant creating a collection with one item, and whether a cover belonged to the song or the collection.

## Decision

- A **song** can be published by itself, with its own page, details and cover.
- A **collection** is an ordered list of references to songs, with its own title, description and cover. Its order belongs to the collection, not to the songs.
- Covers are optional in both, and are stored only as `.bmp` for now. If one is missing, the song and collection can use each other's.
- Anyone can add any published song to their own collection. The song always shows its author's credit.
- If an author removes a song, collections already using it keep working.

*Proposed details:*

- A collection without a cover shows the cover of its first song that has one. A song without a cover shows the cover of the collection it is being viewed in.
- Removal by a moderator applies everywhere.
- Each song gets a short public number, such as `#000123`, when it is first published. It is easy to say in a group chat. Numbers are never reused, and the API still checks visibility, because anyone can guess the next one.

## Alternatives

- **Everything is a collection.** One thing to publish and report, but reusing a song elsewhere is awkward, and "a collection of one" confuses people.
- **Songs exist only inside collections.** Simplest to build, but every reuse creates a copy.

## Consequences

- Sharing one song needs no invented collection around it.
- Songs and collections are both published, listed, reported and hidden, so those rules must cover both.
- People can build collections without uploading songs again, so credit must be visible wherever a song appears.
- Authors should know, before publishing, that others can include their song in collections.
