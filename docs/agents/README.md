# Engineering guide

How to build in this repository. Written for AI agents and useful for people.

**These documents also describe the intended design.** Do not claim that a folder, command, route or test exists without checking.

## Read what the task needs

| If you are | Read |
| --- | --- |
| New to the project | [Product](../product.md), then [Modules](../modules.md) |
| Deciding whether something is in scope | [First release](../first-release.md) |
| Creating a folder, app or package | [Structure](structure.md) |
| Working on login, routes, hosting or storage access | [Architecture](architecture.md) |
| Writing or reviewing any code | [Principles](principles.md) |
| Working on publishing, files, moderation or tests | [Patterns](patterns.md) |
| Working in the NestJS API | [API guide](api.md) |
| Changing or querying the database | [Database guide](database.md) |
| Installing or changing Supabase or the gateway on the server | Ask the project owner. The setup files are private |
| Planning, branching, committing or releasing | [Workflow](workflow.md) |
| Setting up an agent, or editing a skill | [Agent tooling](tooling.md) |
| Reading or checking `.slja` files | [Glossary: song files](../glossary.md#song-files) |
| Making a choice that is hard to undo | [Decisions](../adr/README.md) |

## Rules for agents

1. **Do not settle open decisions.** If the task depends on one, ask the project owner. Never invent a limit, threshold or policy value.
2. **Proposed is not accepted.** Follow a proposed design as the default, and say so when your work relies on it.
3. **Keep one home per fact.** Link to it instead of repeating it.
4. **Update documents in the same change** as the behavior they describe.
5. **Write everything in English.** Interface text goes through translation files. See [Languages](../tech-stack.md#languages).
6. **Never commit `reference/`.** It holds other projects' code and real song files for local reading only. Do not link to it from any document.
7. **Report what you verified.** Reading distro code does not prove that a file imports correctly.

## When documents disagree

Accepted decisions come first, then [First release](../first-release.md), then the documents in this folder. Fix the document that is wrong instead of working around it.
