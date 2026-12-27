# Workflow

How a change goes from an idea to a release.

Status: using OpenSpec and releasing from `development` to `main` are accepted. The other details on this page are proposed.

```text
idea ──► OpenSpec change ──► branch ──► development ──► promote ──► main
```

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | What is released. Changes only through a release from `development` |
| `development` | Where finished work comes together |
| `<type>/<short-name>` | One change, created from `development`, such as `feat/song-upload` |

## Making a change

1. **Decide if it needs a plan.** New or changed behavior starts as an OpenSpec change. A typo, a small fix that restores documented behavior, or a documentation edit does not.
2. **Plan** with `openspec-propose`. Agree on the proposal before writing code. If it depends on an [open decision](../adr/README.md#open-decisions), settle that first.
3. **Build** on a branch with `openspec-apply-change`, together with its tests and documentation. For a large change with independent parts, use `openspec-swarm`.
4. **Commit** with `git-commit`.
5. **Merge** into `development` after `gate` passes. It runs [the same checks](#checks) in GitHub Actions.
6. **Archive** with `openspec-archive-change`, which updates the specifications.

## Checks

| Command | Covers | Needs |
| --- | --- | --- |
| `pnpm check` | Lint, types, tests, builds, formatting and the database plan | Nothing else running |
| `pnpm test:db` | Tests against a real Postgres | `pnpm db:start` first |

`pnpm format` fixes formatting. There are no Git hooks, so run `pnpm check` before pushing.

## Where information goes

| Information | Home |
| --- | --- |
| Product, scope and terms | `docs/` |
| A choice that affects more than one change | `docs/adr/` |
| How to build here | `docs/agents/` |
| How a finished feature behaves | `openspec/specs/` |
| Work being planned or built | `openspec/changes/` |
| Traps and commands that agents would otherwise rediscover | `.serena/memories/` |

Specifications describe features that exist. Do not write them for ideas; those belong in [First release](../first-release.md) or an OpenSpec change.

## Releasing

Use the `promote` skill to go from `development` to `main`. It describes the release, reviews everything in it, and publishes the review after a person has judged each finding. A person merges.
