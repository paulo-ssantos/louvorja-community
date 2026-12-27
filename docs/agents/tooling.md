# Agent tooling

How AI agents are set up in this repository. Skills are shared by everyone. Each person's agent folder stays on their own computer.

**The shared AI tooling lives in this repository.** Skills, plugins, Serena settings and memories, and the planning workflow are committed here, so every engineer and every agent gets the same ones. Nobody should need a private plugin or a personal skill to follow the project's workflow. If you rely on one, bring it here, after removing anything private.

```text
.agents/
  skills/       Shared skills. Committed, and the only place to edit them
  setup.mjs     Connects the skills to your agent
  (the rest)    Yours. Ignored by Git
openspec/       Specifications, planned changes and our workflow. Committed
.serena/        Project settings and shared memories. Committed
.claude/  .hermes/  .opencode/  .gemini/
                Yours. Ignored by Git
```

## Set up your agent

You need Node.js 22 or newer. The script has been tested on Linux, but not yet on Windows or macOS. From the repository root:

```bash
node .agents/setup.mjs claude          # Claude Code
node .agents/setup.mjs hermes          # Hermes
node .agents/setup.mjs opencode        # OpenCode
node .agents/setup.mjs antigravity     # Antigravity
node .agents/setup.mjs claude hermes   # Several at once
```

Start a new agent session afterwards. Run it again when a skill is added or removed.

| Agent | What setup does |
| --- | --- |
| Claude Code | Links each shared skill into `.claude/skills`, without replacing anything already there. A personal skill with the same name in your home folder takes priority |
| Hermes | Trusts this repository, so Hermes reads `.agents/skills` directly. Trust applies to your active Hermes profile. Undo it with `hermes skills untrust` |
| OpenCode | Lists `.agents/skills` in `.opencode/opencode.json`. OpenCode finds the folder without this, but a skill with the same name from your own settings would win |
| Antigravity | Installs nothing, because Antigravity reads `AGENTS.md` and `.agents/skills` by itself. Warns you when a personal skill would hide a shared one in its command line |
| Others | Many agents read `.agents/skills` or `AGENTS.md` without any setup |

Only trust a repository whose skills you have read. A skill is a set of instructions your agent will follow.

## OpenSpec

The `openspec-*` skills need the OpenSpec command:

```bash
npm install -g @fission-ai/openspec
```

This project uses its own workflow, `community`, in `openspec/schemas/community/`:

| File | Owns |
| --- | --- |
| `schema.yaml` | The steps (proposal, specs, design, tasks) and the rules for writing each one |
| `templates/` | The sections of each document |
| `openspec/config.yaml` | Which workflow to use, and the project context added to every document |

The workflow is a copy of OpenSpec's default, `spec-driven`, plus our rules. After upgrading OpenSpec:

1. Run `openspec schema fork spec-driven upstream` to get the new default.
2. Compare it with `openspec/schemas/community`, and copy over changes to OpenSpec's own text.
3. Delete `openspec/schemas/upstream`, then run `openspec schema validate community`.

## Serena

[Serena](https://github.com/oraios/serena) gives agents code navigation and shared memories. It is optional. The memories are plain Markdown in `.serena/memories/`, so any agent can read them.

- Start with `core`, which says when to read each of the others.
- `memory_maintenance` has the writing rules. Memories hold traps, commands and pointers. Facts about the product and its decisions stay in `docs/`.
- After changing memories, check their links:

```bash
uvx --from git+https://github.com/oraios/serena serena memories check
```

When you connect Serena to an agent, use the context made for it: `claude-code`, `opencode` or `antigravity`. Hermes has none of its own.

## Shared skills

| Skill | Use it to |
| --- | --- |
| `quantum-proceed` | Work through a non-trivial task: research, plan, get approval, then execute |
| `openspec-propose`, `openspec-apply-change`, `openspec-archive-change` and others | Plan, build and finish a change. Start with `openspec` if unsure |
| `openspec-swarm` | Build a large change with several agents at once, then review it with two more. For a small change, use `openspec-apply-change` |
| `git-commit` | Check the working tree and organize it into commits |
| `promote` | Describe, review and publish a release |

[Workflow](workflow.md) shows when to use each one.

## Changing the tooling

- **Edit a skill** in `.agents/skills/`, never through a copy in your agent's folder.
- **Add a skill** as `.agents/skills/<name>/SKILL.md`, with a `name` and a `description` that says when to use it. Keep it neutral, so it works in any agent.
- **Do not edit the `openspec-*` skills**, except `openspec-swarm`, which is ours. OpenSpec generates the others. Refresh them with `openspec update` and commit the result.
- **Support another agent** by adding it to `.agents/setup.mjs`, and only if it cannot read `.agents/skills` by itself.
- **Never put secrets, personal paths or company material in a shared skill.** This repository is meant to be public.
- **Personal preferences** belong in your own agent's settings.
- **Rules for everyone** belong in `docs/agents/`. Nothing in your own agent's folder is shared.
