# MVP scope and feature rules

Status: proposed first release; scope and permissions are subject to review.

## First useful flow

A volunteer receives a permanent collection link in a group chat, opens it without signing in, sees the ordered track list and available variants, and downloads an authorized file that has been tested in a supported distro version. A partner distro can use the same public catalog API to discover the collection.

Start with one curated collection and one agreed distro integration. The target is not a full publishing platform on launch day. Whether Community will host its own catalog entries, index partner entries, or mix the two is open; a curated entry can link to an authorized source without rehosting it.

## Proposed rules

- **Discovery:** Public, stable links for published entries; the web catalog supports basic search. The public API supports paginated discovery and collection details, with compatibility data available to distro clients.
- **Catalog records:** A collection has an ordered track list. Keep the collection, its published revisions, and downloadable artifacts distinct; a track can have multiple presentation variants. Keep the original file where authorized, rather than silently converting it.
- **SLJA:** Read supported archive contents and metadata, not just the extension or filename. Record slides, images, and actual audio presence separately. A playback label alone does not establish that a backing track is included. Keep sample fixtures local unless redistribution permits publishing them.
- **Compatibility:** Record compatibility against the exact artifact and distro/app version. Untested means unknown, not compatible or incompatible. Verify accented text, slides, images, audio and timing where present, and offline playback after import. Projection of imported material must not depend on the Community API.
- **Publication:** Curated writes only in the first release. Keep credit and source provenance, check redistribution permission before hosting, and do not expose partially uploaded or unpublished files. Agree on basic reporting and takedown ownership before accepting public uploads.

## Done when

- A person can follow the public link and see the collection without an account.
- The listing and detail endpoints can be consumed by the chosen partner distro client, with unknown compatibility distinguished from tested versions.
- At least one authorized artifact imports successfully in the stated distro version, with relevant features verified and playback available offline.

## Not in the first release

Open self-service submissions, universal conversion, rankings, discussion feeds, full Q&A, and automated project synchronization. A curated project directory can follow independently. Do not duplicate Piano's public catalog without agreeing on how the two should work together.

## Decisions before implementation

Choose the starting collection and partner distro; agree on linking versus hosting and who owns publication; select the first tested import cases. Piano and Violin are candidates, not confirmed integrations; Flute's application code was not available in the local reference checkout.

## Local evidence

The four examples under `../reference/slja/` cover three songs; two archives contain MP3s. Piano's catalog and local-copy behavior are in `../reference/louvorja-distros/piano/app/src/modules/community/services/community-catalog.ts`. Violin's split and unified export modes are in `../reference/louvorja-distros/violin/violin-app/src/helpers/CustomSongPackage.ts`. Source inspection is not a cross-distro import test.
