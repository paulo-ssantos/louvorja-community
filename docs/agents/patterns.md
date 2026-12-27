# Patterns

Default solutions for the problems this project will meet. Status: proposed. Use the smallest one that protects the rule. NestJS code templates are in the [API guide](api.md#templates).

## Publishing

Songs and collections are published separately, with the same rules. Each has a lasting identity and public link. A **revision** is a snapshot of its details: the versions of a song, or the songs in a collection and their order.

- A draft is visible only to its author. Publishing makes one ready revision public immediately.
- A published revision never changes. Editing creates a new draft, and publishing it replaces the old revision in one step.
- Each song or collection has at most one public revision. Lists, details and downloads all use that same source.

**Before publishing, check that:**

1. the author owns it and has accepted the current terms
2. the account is within its publishing limits
3. every file has passed its checks and is stored
4. the draft has not changed since the author reviewed it
5. every song in a collection is published, or is published together with it

Do these checks and the change of public revision in one short transaction. Use a lock or a conditional update, so two simultaneous requests cannot both succeed. If publishing fails, the previous revision stays public.

## Visibility and moderation

- One place decides whether a song or collection is visible, and every list, detail and download route asks it.
- Hiding, restoring and removing are separate actions. Each records who did it, when and why. An automatic hide is recorded as the system's action.
- Count at most one active report per person for each song or collection.
- An author cannot make hidden work public again by publishing a new revision.
- When an author removes a song, collections already using it keep working. When a moderator removes it, it disappears everywhere.
- A rights removal applies to the stored content, so it affects every song that [shares it](../adr/0009-store-identical-songs-once.md).
- Removal stops new downloads. It cannot recall copies already downloaded, so never promise that.
- Keep thresholds and limits together in one policy file, not spread through services.

## Checking song files

Treat every upload as hostile. The [Glossary](../glossary.md#song-files) describes the format and its traps.

- Limit the upload size, the number of files inside, and the total size after unpacking.
- Reject absolute paths, paths that leave the archive, links and nested archives. Handle backslash paths deliberately.
- Require a readable `slides.lja`. Check that referenced audio and images exist.
- Check file contents, not extensions. Never run anything found inside.
- Record what is really there: slide count, images, and whether audio is present.
- Keep the original bytes and a fingerprint of the contents. Never repair a file silently.
- Tell the author what is wrong in words they can act on.

## Storing files

The database and storage cannot share a transaction, so the order matters:

1. Write the file to a private address that is never reused.
2. Check it.
3. Save the record that points to it.
4. Allow it to be published.

If step 1 or 2 fails, nothing public changes. If step 3 fails, the file is an orphan. Remove orphans later with a repeatable cleanup that waits a safe period and never touches files in use. Do not keep a transaction open while transferring a file.

## API contract

- NestJS generates the OpenAPI description. The website's types come from it, and distros receive the same file.
- CI fails if the generated description changes without being committed.
- Lists have a maximum page size and a stable order with a unique tie-breaker. Return `hasMore` instead of an expensive total.
- Use public identifiers. Never expose storage addresses or internal keys.
- Return a cover and song file as links to API routes.

| Status | Meaning |
| --- | --- |
| `400` | The request is malformed |
| `401` | Sign-in is missing or invalid |
| `403` | Signed in, but not allowed |
| `404` | Does not exist, or is not visible to this person |
| `409` | Conflicts with a newer change |
| `429` | Too many requests |

## Tests

Test each rule at the level where it can really fail.

| Level | Proves | Not enough on its own |
| --- | --- | --- |
| Unit | Policy rules, response mapping, file checks with generated files | Booting NestJS to test a pure function |
| Integration, real Postgres | Migrations, constraints, simultaneous publish and hide, failed writes | A mocked database |
| HTTP | Public and protected routes, bad tokens, other people's drafts, hidden collections, response shape | Tests that replace the guard |
| Product | Upload on the website, import into Piano, play offline | Reading distro code |

Use generated files or files cleared for redistribution. Never commit a real song without permission.

## Running it

- Every request has an ID that appears in logs and error responses.
- Log the route pattern, status and duration, not the full address or body.
- Have one check that the process is alive and one that its dependencies respond. Neither reveals details publicly.
- Alert on repeated errors, low disk space and failed backups. Song audio makes disk space the first likely limit.
