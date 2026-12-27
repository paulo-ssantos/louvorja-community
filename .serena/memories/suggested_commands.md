# Suggested commands

Run from the repository root.

## Checks

- `pnpm check`: lint, types, tests, builds, formatting, database plan. No database needed.
- `pnpm test:db`: tests against Postgres. Run `pnpm db:start` first.
- `pnpm format`: fix formatting. Skips Markdown, `openspec/`, `.agents/` and `.serena/`.
- `pnpm --filter @lja-community/<web|api|db> <lint|typecheck|test>`, and `build` for the first two: one package. The website's `test` needs its `build` first.

## Running

- `pnpm dev`: website on 3000, API on 3001. The API reads `db/local.env`.
- `pnpm db:start`, `db:stop`, `db:reset`, `db:sqitch <arguments>`: `docs/agents/database.md#commands`. `reset` deletes local data.

## Agents

- `node .agents/setup.mjs <claude|hermes|opencode|antigravity>`: connect the shared skills. Safe to repeat. Start a new agent session afterwards.

## OpenSpec

- `openspec list` / `openspec list --specs`: changes in progress / finished behavior
- `openspec status --change <name>`: which documents are missing
- `openspec validate --all --strict`: run before showing or finishing a change
- `openspec schema validate community`: run after editing our workflow

## Memories

- `uvx --from git+https://github.com/oraios/serena serena memories check`: find broken references. Works without installing Serena.
