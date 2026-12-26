# 0009: Store identical songs once

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Popular songs will be uploaded many times, and audio makes them large. The server's disk is limited.

## Decision

When two uploads are exactly the same, with the same audio, lyrics, version and type, Community stores the content once and refers to it. This is internal. Each person still sees and controls their own song, with their own title, credit and number.

Two files can match inside but differ as ZIP files. A download may then return the first uploader's file.

*Proposed details:*

- Compare what is inside the file: the audio and image bytes, and every slide setting. Two exports of the same song can differ as ZIP files even when their contents match.
- Any difference means different content. Never merge songs that are only similar.
- Delete stored content only when no song or collection uses it.
- A rights complaint is about the content, so removing it affects every song that shares it. A report about a wrong title affects only that song.

## Alternatives

- **Show people that the song already exists and reuse it.** Fewer duplicates in search, but it exposes an internal optimization and raises questions about whose song it is.
- **Store every upload separately.** Simplest, but wastes the most limited resource.

## Consequences

- Less storage, smaller backups and better caching.
- Search can show the same song more than once, from different people.
- An author may download a file that is not byte-for-byte the one they uploaded, although its contents are the same.
