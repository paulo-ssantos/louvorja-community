# Conventions

Owners: `docs/agents/principles.md` (how to decide), `docs/agents/patterns.md` (publishing, files, moderation, tests), `docs/agents/structure.md` (folders and names), `docs/agents/workflow.md` (branches, releases).

## Easy to get wrong

- Routes are closed by default. `@Public()` is the only way to open one.
- Pass the actor as an argument. No hidden request context.
- No base classes for sharing dependencies, no single-implementation interfaces, no generic repositories.
- Map response fields by name. Never return a database row.
- A published revision never changes. Editing creates a draft.
- Upload order: store privately, check, save the record, then allow publishing. A public record must never point to a missing file.
- `packages/api-contracts` appears when the website first calls the API, not before.

## Documents

- One home per fact, linked from elsewhere. Update it in the same change as the behavior.
- Decision records: short, from `docs/adr/0000-template.md`, plus a row in `docs/adr/README.md`. Remove the matching open question.
- `docs/` pages may state a proposal only if it is marked *Proposed*.
- Do not link from `docs/` to `reference/`, or name private repositories used as inspiration.

## Skills

- Edit in `.agents/skills`, never through an agent's own folder.
- `openspec-*` skills are generated, except `openspec-swarm`. Project behavior goes in `openspec/schemas/community` instead.
- Shared AI tooling must live in this repository. A skill, plugin or Serena setting that exists only in someone's personal setup is a gap: port it, without private content.
