# Agent guide

Louvor JA Community is a planned website and public API where Adventist church media teams share custom song collections, and where Louvor JA apps read them.

**Status: early development.** The website, the API and the database start and are tested, but have no features yet: no sign-in, songs or collections.

## Start here

- [docs/agents/README.md](docs/agents/README.md): engineering rules, and which document to read for each task
- [docs/README.md](docs/README.md): index of all documentation
- [docs/adr/README.md](docs/adr/README.md): what is decided and what is still open
- [docs/agents/workflow.md](docs/agents/workflow.md): branches, checks, OpenSpec, commits and releases
- [docs/agents/tooling.md](docs/agents/tooling.md): shared skills and agent setup
- [.serena/memories/core.md](.serena/memories/core.md): traps already found, and which memory to read for each topic. Plain Markdown, so Serena is not required

Read only what the task needs.

## Always

- Ask the project owner before settling an open decision. Never invent limits, thresholds or policies.
- Write code, documentation, commits and memories in English.
- Keep each fact in one document, and link to it from others.
- Update the documentation in the same change as the behavior.
- Plan new or changed behavior as an OpenSpec change before writing code.
- Keep shared AI tooling (skills, plugins, Serena settings and memories) in this repository, never only in a personal setup.
- Never commit or link to `reference/`. It holds other projects' code and real song files, for local reading only.
- Never commit or link to `infra/`. It holds the project owner's private server setup.
- Never read or commit `.env` files or secrets.
- Say what you verified, and what you only inferred.
