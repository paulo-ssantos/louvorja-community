# 0003: Host song files, including audio

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Many custom songs include sung or playback audio, and are incomplete without it. Church teams generally know where their songs come from, and the project owner wants sharing to stay simple.

Knowing where a song came from is not the same as having permission to share it. Lyrics, arrangements, recordings and images can each have different owners, and hosting makes Community a distributor.

## Decision

Community stores and serves complete `.slja` files, including audio. Publishing stays simple: authors accept the terms, and rights problems are handled through reports and removal.

## Alternatives

- **Slides and lyrics only.** Smaller files and less risk, but incomplete songs. Lyrics also have owners.
- **Audio only with a proven license.** Safer, but most volunteers could not provide the proof.
- **Link to files hosted elsewhere.** Less responsibility, but links break and files can change without notice.

## Consequences

- Operators and distros receive complete, usable songs.
- Audio makes storage, transfer and backups significant costs on one server.
- The project accepts legal risk. Accepting terms does not remove it.
- A person must be responsible for complaints, and removal must work from day one.
- A review by someone qualified in Brazilian copyright law is recommended before public launch. It is listed as [open](README.md#open-decisions).
