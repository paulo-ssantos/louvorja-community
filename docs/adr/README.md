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
| [0013: Run NestJS on Fastify](0013-run-nestjs-on-fastify.md) | Accepted |
| [0014: Validate data with Zod](0014-validate-with-zod.md) | Accepted |
| [0015: Build the interface with shadcn-vue](0015-use-shadcn-vue.md) | Accepted |
| [0016: Run repository tasks with Turborepo](0016-run-tasks-with-turborepo.md) | Proposed |
| [0017: The address decides the page language](0017-the-address-decides-the-language.md) | Proposed |
| [0018: Launch without a page cache](0018-launch-without-a-page-cache.md) | Proposed |

## Open decisions

This is the only list of open decisions. Records marked *Proposed* above also need confirmation. Do not settle one inside code or another document: write a record, or update the document that owns the rule, and remove the line here.

### Needed before the data model

| Question | Why it matters |
| --- | --- |
| When an author updates a song, do collections that use it show the update? | Decides whether a collection points to a song or to one revision of it. *Recommendation:* yes |
| What happens to published songs when their author deletes the account? | Collections depend on them, and privacy law applies. *Recommendation:* keep them with an anonymous credit, and include this in the legal review |

### Needed before the first deployment

| Question | Why it matters |
| --- | --- |
| What is the public gateway? | Supabase replaced Kong with Envoy and will remove its Kong setup. The server's Coolify proxy already receives public traffic. *Recommendation, not tested yet:* let that proxy forward only the allowed addresses, after proving it blocks everything else |
| Does the website run on Vercel? | Its free plan is for non-commercial use, and going over its limits can pause the site. *Recommendation:* yes. Ask Vercel first if the project will take donations, and keep the website able to run on our server |
| Do we run Coolify's Supabase template, or our own smaller setup? | The template also exposes the database API, Storage and Studio, and stores files through a MinIO fork. *Recommendation:* our own, with only the services in [Architecture](../agents/architecture.md#supabase-services) |
| Where do backups go, how often, and who else can restore them? | Losing the catalog would affect every distro. *Recommendation:* every night to storage outside the server, with a monthly restore test and a second trusted person |

### Needed before publishing works

| Question | Why it matters |
| --- | --- |
| What are the size limits per file, collection and account? | The server's disk and transfer are finite. *Recommendation:* 30 MB per song file. The largest sample is 17.4 MB |
| Do downloads pass through the API or go directly to storage? | Audio could compete with the API for the same server. *Recommendation:* through the API, so hiding a song takes effect at once. Measure it on the real server |
| Which sign-in methods do we offer? | Email needs a sending service. *Recommendation:* Google, and a code sent by email |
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
| How are releases deployed? | Every release and database change depends on it |

### Can wait

| Question | Why it matters |
| --- | --- |
| Does the tools directory from the first version return? | Future scope |
| How will people sign in from a desktop app to publish? | Publishing from distros comes later |

## Writing a record

Copy [the template](0000-template.md), use the next number, and add it to the table above. Accepted records are not rewritten. If a decision changes, add a new record and mark the old one *Superseded*.

Write one when a choice affects more than one part of the system, changes a public contract, or would be expensive to undo. Smaller choices belong in the change that makes them.
