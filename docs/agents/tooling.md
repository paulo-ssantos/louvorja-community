# Agent tooling

How AI agents are set up in this repository. Skills are shared by everyone. Each person's agent folder stays on their own computer.

```text
.agents/
  skills/       Shared skills. Committed, and the only place to edit them
  setup.mjs     Connects the skills to your agent
openspec/       Specifications and planned changes. Committed
.claude/        Yours. Created by setup, ignored by Git
.hermes/        Yours. Ignored by Git
```

## Set up your agent

You need Node.js 22 or newer. The script has been tested on Linux, but not yet on Windows or macOS. From the repository root:

```bash
node .agents/setup.mjs claude          # Claude Code
node .agents/setup.mjs hermes          # Hermes
node .agents/setup.mjs claude hermes   # Both
```

Start a new agent session afterwards. Run it again when a skill is added or removed.

| Agent | What setup does |
| --- | --- |
| Claude Code | Links each shared skill into `.claude/skills`, without replacing anything already there. A personal skill with the same name in your home folder takes priority |
| Hermes | Trusts this repository, so Hermes reads `.agents/skills` directly. Trust applies to your active Hermes profile. Undo it with `hermes skills untrust` |
| Others | Many agents read `.agents/skills` or `AGENTS.md` without any setup |

Only trust a repository whose skills you have read. A skill is a set of instructions your agent will follow.

### OpenSpec

The `openspec-*` skills need the OpenSpec command:

```bash
npm install -g @fission-ai/openspec
```

## Shared skills

| Skill | Use it to |
| --- | --- |
| `quantum-proceed` | Work through a non-trivial task: research, plan, get approval, then execute |
| `openspec-propose`, `openspec-apply-change`, `openspec-archive-change` and others | Plan, build and finish a change. Start with `openspec` if unsure |
| `git-commit` | Check the working tree and organize it into commits |
| `promote` | Describe, review and publish a release |

[Workflow](workflow.md) shows when to use each one.

## Changing the tooling

- **Edit a skill** in `.agents/skills/`, never through a copy in your agent's folder.
- **Add a skill** as `.agents/skills/<name>/SKILL.md`, with a `name` and a `description` that says when to use it. Keep it neutral, so it works in any agent.
- **Do not edit the `openspec-*` skills.** OpenSpec generates them. Refresh them with `openspec update` and commit the result.
- **Support another agent** by adding it to `.agents/setup.mjs`, and only if it cannot read `.agents/skills` by itself.
- **Never put secrets, personal paths or company material in a shared skill.** This repository is meant to be public.
- **Personal preferences** belong in your own agent's settings.
- **Rules for everyone** belong in `docs/agents/`. Nothing inside `.claude/` or `.hermes/` is shared.
