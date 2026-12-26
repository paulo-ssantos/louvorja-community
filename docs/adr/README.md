# Decisions

Choices that affect the whole project or are hard to reverse. Each has a short record of what was decided and why.

## Records

| Decision | Status |
| --- | --- |
| [0001: Community is the source for custom collections](0001-community-is-the-source-for-custom-collections.md) | Accepted |
| [0002: Publish immediately, with guardrails](0002-publish-immediately-with-guardrails.md) | Accepted |
| [0003: Host song files, including audio](0003-host-song-files-including-audio.md) | Accepted |
| [0004: Use Nuxt for the web app](0004-use-nuxt-for-the-web-app.md) | Accepted |
| [0005: Deliver collections as data plus song files](0005-deliver-collections-as-data-plus-song-files.md) | Accepted |
| [0006: NestJS is the only application API](0006-nestjs-is-the-only-application-api.md) | Proposed |
| [0007: Songs stand alone, and collections refer to them](0007-songs-stand-alone.md) | Accepted |
| [0008: One song can have several versions](0008-one-song-can-have-several-versions.md) | Accepted |
| [0009: Store identical songs once](0009-store-identical-songs-once.md) | Accepted |
| [0010: Manage the database with Sqitch](0010-manage-the-database-with-sqitch.md) | Accepted |
| [0011: Query the database with Kysely](0011-query-the-database-with-kysely.md) | Accepted |
| [0012: Use pnpm](0012-use-pnpm.md) | Accepted |

## Open decisions

This is the only list of open decisions. Records marked *Proposed* above also need confirmation. Do not settle one inside code or another document: write a record, or update the document that owns the rule, and remove the line here.

### Needed before the data model

| Question | Why it matters |
| --- | --- |
| Must a download be the author's exact file, or one with identical contents? | How much storage can be shared |
| Are covers kept only as `.bmp`, or also in a smaller format for the website? | `.bmp` files are large, and pages show many covers |
| Which HTTP server does NestJS use, Express or Fastify? | Affects file uploads and downloads |
| Is the [proposed test database](../agents/database.md#testing) approach accepted? | Publishing rules cannot be proven without a real database |

### Needed before publishing works

| Question | Why it matters |
| --- | --- |
| What are the size limits per file, collection and account? | The server's disk and transfer are finite |
| Do downloads pass through the API or go directly to storage? | Audio could compete with the API for the same server |
| What limits apply to new accounts, and how is trust earned? | Required guardrail |
| How many reports hide a collection, and how is abuse of reports prevented? | A few people could hide good content |
| What counts for ranking: downloads, votes, or something else? | Required for launch, and easy to manipulate |

### Needed before the Piano integration

| Question | Why it matters |
| --- | --- |
| Do Piano's existing community collections move to Community? | Ownership, credit and duplicates |
| How do distros show songs that are not in any collection? | Songs can now be published alone |
| How do distros receive the API contract and notice of breaking changes? | Installed apps update slowly |
| Is the classic app a supported target? | It set the file conventions that other apps follow |

### Needed before public launch

| Question | Why it matters |
| --- | --- |
| Who reviews reports and handles takedowns? | *Working assumption:* the project owner, until volunteers join |
| How does someone become a moderator, and lose that role? | Moderators can hide and remove other people's work |
| What do the terms say, and has someone qualified in Brazilian copyright law reviewed the plan? | See [0003](0003-host-song-files-including-audio.md) |
| Where do automated checks and deployments run? | Every release and database change depends on them |
| How often are backups made, and who tests restoring them? | Losing the catalog would affect every distro |

### Can wait

| Question | Why it matters |
| --- | --- |
| Does the tools directory from the first version return? | Future scope |
| How will people sign in from a desktop app to publish? | Publishing from distros comes later |

## Writing a record

Copy [the template](0000-template.md), use the next number, and add it to the table above. Accepted records are not rewritten. If a decision changes, add a new record and mark the old one *Superseded*.

Write one when a choice affects more than one part of the system, changes a public contract, or would be expensive to undo. Smaller choices belong in the change that makes them.
