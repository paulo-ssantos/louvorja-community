---
name: promote
description: Take a release from development to main in three steps - describe the release, review everything in it, and publish the review after the engineer has judged each finding. Use when the user says "promote", prepares a release, or asks for a release description or release review.
license: MIT
metadata:
  author: louvorja-community
  version: "1.0"
---

# Promote

Prepare a release from `development` to `main`. A person decides what happens to each finding, and a person merges.

| Step | Produces | Changes anything outside this computer? |
| --- | --- | --- |
| `describe` | `.promote/description.md` | No |
| `review` | `.promote/review.md` | No |
| `publish` | A pull request and its review comment | Yes, after approval |

If the user does not name a step, look at `.promote/` and suggest the next one. `.promote/` is ignored by Git. The pull request is the lasting record.

## Before every step

1. Run `git fetch`, then resolve the range `origin/main...origin/development`.
2. If there is no remote or the range is empty, say so and stop.
3. Save the head commit in the file the step writes. If an earlier file has a different head commit, say what changed since, and ask whether to redo that step or continue. Never present an old review as covering new commits.

## `describe`

Read the commits, the diff, archived OpenSpec changes, new decision records and new database changes in the range. Write `.promote/description.md`:

```markdown
# Release: <short summary>

Range: <base>..<head>

## What changes for people
## Public API
## Database
## How it was checked
## Risks, and how to recover
```

- Group by outcome, not by commit.
- Under **Public API**, say whether installed distros are affected.
- Under **Database**, list each change in order and whether it only adds or also removes something. See `docs/agents/database.md`.
- Under **How it was checked**, write only what was really run. If nothing was, say so.

## `review`

Review the whole range, not only the latest commits. Do not fix or post anything in this step.

1. **Divide** the diff by area, such as API, web, database and documentation. If you can run agents in parallel, give each one an area. Otherwise go through them one at a time.
2. **Look** in each area for:
   - wrong behavior, lost data, and actions that conflict when they happen together
   - missing permission checks, or hidden and draft content becoming visible
   - changes that break the public API for installed distros
   - database changes that are unsafe while the previous version is still running
   - secrets, personal data in logs, and song files that should not be in the repository
   - behavior that no longer matches the documentation, or an open decision settled in code
3. **Challenge** every finding. Try to prove it wrong by reading the surrounding code or running a test. Drop what does not hold up, and mark what you could not confirm.
4. **Write** `.promote/review.md`, most serious first:

```markdown
### <number>. <the problem in one sentence>
- Where: <file:line>
- Happens when: <concrete situation and result>
- Severity: blocker | should fix | note
- Confirmed: yes, by <how> | not confirmed, because <why>
- Decision: pending
```

Also list which areas you covered and what you could not check. If there are no findings, say that plainly.

## `publish`

1. Go through the findings with the engineer. Record one decision for each: **fix now**, **create an issue**, **accept** with a reason, or **not a problem** with a reason.
2. If anything is marked *fix now*, stop. After the fix, review the new commits and return here.
3. Show the exact pull request title and body, the review comment, and any issues to be created. Ask for approval.
4. After a yes, use `gh` to create or update them. Then share the links.

Never merge, approve the pull request, or deploy. Never publish while a decision is still pending.
