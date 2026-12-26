# Task completion

## Every change

1. Run the check named in the task, and write its real result beside it.
2. `openspec validate --all --strict` if anything under `openspec/` changed.
3. Links between documents resolve, including anchors.
4. The document that owns each changed fact is updated. New trap or command: update the matching memory, then check references.
5. `git status`: nothing from `reference/`, no personal agent folder, no `.env`, no private repository names.

## Code

Not available yet. After `set-up-the-monorepo`: `pnpm check` for everything that needs no database, and `pnpm test:db` for the rest. That change must confirm the exact commands here.

## Reporting

- Separate what was run, what was only read, and what nobody checked.
- A test that failed for an unrelated reason proves nothing. Example: a stale-file check that stopped on a compile error.
- Commit, push or publish only when the user asks.
