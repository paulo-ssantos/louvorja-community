# Modules

What each part of the product is responsible for, and when it arrives. The [first release](first-release.md) has the detailed rules for launch.

| Module | Purpose | When |
| --- | --- | --- |
| [Songs and collections](#songs-and-collections) | Publish, find and download songs and custom collections | First release |
| [Accounts and reputation](#accounts-and-reputation) | Author profiles, trust and ranking | First release |
| [Moderation](#moderation) | Reports, hiding and removal | First release |
| [Distro integration](#distro-integration) | The public API that distros read | First release, starting with Piano |
| [Community Q&A](#community-qa) | Public questions and useful answers | Next |
| [Project directory](#project-directory) | Distros and church-media projects seeking help | After Q&A |

## Songs and collections

The core of the product. People can browse and download without an account.

- A **song** has its own page and can be shared alone. It can have [several versions](adr/0008-one-song-can-have-several-versions.md), such as sung and playback, each in its original `.slja` file.
- A **collection** is an ordered list of songs, with its own title, description and cover. A song can be in [many collections](adr/0007-songs-stand-alone.md).

This module decides what is publicly visible. Every other module asks it instead of checking on its own.

## Accounts and reputation

A profile shows who published what. Reputation does two jobs:

- **Recognition:** contributors and popular collections are visible to everyone.
- **Trust:** new accounts start with publishing limits, which relax as they earn trust.

## Moderation

Publishing is immediate, so this module handles what goes wrong. People can report a song or collection that is wrong, low quality, outside the project's purpose, or a rights problem. Enough reports hide it until someone reviews it.

## Distro integration

One public API for all distros. It returns rich information about collections, songs and authors, and has separate routes to download each song file and cover. Reading needs no account.

- **First:** Piano. Its maintainers have said they intend to use Community as their store for custom collections. That is stated intent, not a formal commitment.
- **Later:** other distros, once the Piano integration works. Their apps are open source, so this project can also contribute the integration itself.
- **Later:** publishing directly from inside a distro.

## Community Q&A

Public, searchable questions about sound, projection and church media, easy to link from a group chat. It is questions and answers, not a social feed.

## Project directory

Helps volunteers find distros and related projects, their maintainers, and how to contribute. It starts with entries written by hand, not automated GitHub activity.

## Undecided

The first version of Community also had a directory of media tools. Whether it returns is an [open decision](adr/README.md#open-decisions).
