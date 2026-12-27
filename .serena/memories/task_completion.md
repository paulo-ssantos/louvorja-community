# Task completion

## Every change

1. Run the check named in the task, and write its real result beside it.
2. `openspec validate --all --strict` if anything under `openspec/` changed.
3. Links between documents resolve, including anchors.
4. The document that owns each changed fact is updated. New trap or command: update the matching memory, then check references.
5. `git status`: nothing from `reference/`, no personal agent folder, no `.env`, no private repository names.

## Code

1. `pnpm check`
2. `pnpm db:start`, then `pnpm test:db`, if the API's database code or anything in `db/` changed
3. After a database change, also `pnpm db:sqitch revert -y` and `pnpm db:start`, to prove the revert script

## Reporting

- Separate what was run, what was only read, and what nobody checked.
- A test that failed for an unrelated reason proves nothing. Example: a stale-file check that stopped on a compile error.
- Commit, push or publish only when the user asks.
