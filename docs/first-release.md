# First release

What must work at launch. Everything here ships together, in one public launch.

Status: the scope is accepted. Rules marked *proposed* have not been confirmed. Missing values, such as limits and thresholds, are listed under [open decisions](adr/README.md#open-decisions) and must not be invented in code.

## Four journeys that must work

1. **An operator finds a song or collection.** They open a link from a group chat without signing in, see what it contains and who made it, and download what they need.
2. **A creator publishes.** They sign in, accept the terms, upload songs, add details, and publish one song or a collection. It is public immediately.
3. **A distro reads the catalog.** Piano lists collections, shows their details and author, and downloads each song. The songs then work offline.
4. **Someone reports a problem.** The report is recorded. After enough reports the song or collection is hidden, and a moderator restores or removes it.

## Rules

### Finding and downloading

- Published songs and collections are public and need no account.
- *Proposed:* links are permanent, and the website and API support search and paginated lists.
- A collection can include songs published by other people, always with credit, and keeps the order its author chose.

### Publishing

- Publishing happens on the website, with a Community account.
- The author must accept the terms before publishing.
- *Proposed:* uploading is not publishing. Incomplete or rejected uploads are never visible.
- *Proposed:* the form asks for the song's source or credit, and keeps everything else optional where possible.

### Files

- Each uploaded file is one `.slja`, audio included. Community keeps the original and does not convert it. A song can have [several versions](adr/0008-one-song-can-have-several-versions.md), such as sung and playback.
- Automatic checks run before a file can be published. They reject broken, unsafe or oversized files, and read the real contents instead of trusting the file name.
- *Proposed:* record what the file actually contains. A label such as "playback" does not prove there is audio.
- *Proposed:* passing the checks means the file is valid, not that it works in every distro. Compatibility stays *unknown* until someone tests that exact file in a named app version.

### Guardrails

All four must exist on launch day:

- automatic file checks
- publishing limits for new accounts
- reports that can automatically hide a song or collection
- public ranking and contributor recognition

## Not in this release

- Publishing from inside a distro
- Integrations beyond Piano
- Community Q&A and the project directory
- Converting files between formats
- Official hymnals, albums or Bible data

## Ready to launch when

*Proposed.*

- All four journeys work for someone who has never seen the project.
- A collection published on the website appears in Piano, imports correctly, and plays offline.
- Reports, hiding, restoring and removal have each been tested by a person.
- Backups of both the database and the files have been restored successfully.
- The terms are published and someone is responsible for complaints. A copyright review is [recommended](adr/0003-host-song-files-including-audio.md) before this point.

## Suggested build order

*Proposed.* There is one public launch, but building in this order tests the riskiest parts first:

1. Upload one real `.slja`, check it, and store it.
2. Read collections and download songs through the API.
3. Import those songs into Piano.
4. Accounts, terms and publishing on the website.
5. Reports, hiding and new-account limits.
6. Profiles and ranking.
7. Backups, monitoring and launch checks.
