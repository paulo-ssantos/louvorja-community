# 0008: One song can have several versions

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

The same song often exists sung and as playback. Distros treat them as one song with two audio options, but store them differently: as two `.slja` files, or as one file with both tracks. Arrangements and keys can also differ.

## Decision

A song has one or more **versions**. Each version is one `.slja` file with an audio tag:

| Tag | Meaning |
| --- | --- |
| `sung` | Audio with vocals |
| `playback` | Instrumental audio |
| `both` | One file with both tracks |
| `none` | Slides only |

A version can also have a short label, such as "Acoustic" or "In G".

The author chooses the tag. File checks can confirm that audio exists, but cannot tell singing from playback. A file with no audio can only be tagged `none`.

## Alternatives

- **Separate songs with a tag.** Simpler, but a collection of 10 songs would list 20 items, and nothing would connect the pairs.
- **One song with two fixed audio fields.** Matches some distros, but leaves no room for other arrangements.

## Consequences

- A collection lists each song once, and the operator chooses the version.
- Distros can take only the version they support.
- Uploading a pair of files needs help from the form to join them into one song.
- Different lyrics usually mean a different song, not a version. The form should say so.
