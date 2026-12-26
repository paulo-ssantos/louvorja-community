# Suggested commands

Only commands that exist now. `set-up-the-monorepo` adds the `pnpm` and database ones, and must update this memory.

## Agents

- `node .agents/setup.mjs <claude|hermes|opencode|antigravity>`: connect the shared skills. Safe to repeat. Start a new agent session afterwards.

## OpenSpec

- `openspec list` / `openspec list --specs`: changes in progress / finished behavior
- `openspec status --change <name>`: which documents are missing
- `openspec validate --all --strict`: run before showing or finishing a change
- `openspec schema validate community`: run after editing our workflow

## Memories

- `uvx --from git+https://github.com/oraios/serena serena memories check`: find broken references. Works without installing Serena.
