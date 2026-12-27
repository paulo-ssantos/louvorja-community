# Core

Louvor JA Community: website and public API where Adventist church media teams share custom song collections, and Louvor JA apps ("distros") read them.

## Status

See the top of `AGENTS.md`. Many documents describe a design, so check the file tree before relying on a path.

## Source map

- `apps/web` (Nuxt), `apps/api` (NestJS), `db` (Sqitch). Each is a workspace package named `@lja-community/<name>`.
- `docs/`: product, decisions, engineering guides. Owns every fact. Start at `docs/agents/README.md`, which routes by task.
- `docs/adr/README.md`: the only list of accepted, proposed and open decisions.
- `openspec/`: specs, changes, and our own workflow in `openspec/schemas/community`.
- `.agents/`: shared skills and `setup.mjs`. Edit skills only here.
- `reference/`: gitignored checkouts and real song files. Local reading only: never commit, link or quote.

## Invariants

- Open decision needed? Ask the project owner. Never invent a limit, threshold or policy.
- *Proposed* is a default, not an approval. Say so when relying on it.
- Everything in the repository is in English. Interface text is translated: pt-BR first, then es.
- Memories hold traps, commands and pointers. If a fact belongs in `docs/`, write it there.

## Other memories

- Choosing or upgrading a tool, or a build that fails after an upgrade: `mem:tech_stack`
- Commands that exist today: `mem:suggested_commands`
- Writing code, docs, skills or decisions the way this project expects: `mem:conventions`
- Before saying a task is done: `mem:task_completion`
- Reading, checking or generating `.slja` files and covers: `mem:domain/song_files`
- NestJS, uploads, tokens, OpenAPI, Railpack: `mem:api/core`
- Nuxt, components, caching, languages: `mem:web/core`
- Sqitch, Kysely, database users, database tests: `mem:db/core`
- Self-hosted Supabase, Coolify, image conversion, backups: `mem:infra/supabase`
- Adding or changing a memory: `mem:memory_maintenance`
