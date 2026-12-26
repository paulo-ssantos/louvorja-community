---
name: quantum-proceed
description: >
  A structured execution protocol for AI agents. Triggers whenever the user
  says "how proceed", "quantum proceed", uses the [HOW PROCEED] tag, or asks
  the agent to start working on a task that requires research, planning, or
  touching existing code. This skill enforces a disciplined loop: research all
  sources → audit the codebase → deep thinking → plan → human approval →
  execute with incremental check-ins. Use this skill for ANY non-trivial
  engineering task, feature implementation, refactoring, debugging session, or
  architecture decision. Do NOT skip steps even if the task seems simple — the
  value is in the discipline of the loop.
license: MIT
metadata:
  author: paulo-ssantos
  version: "1.0"
---

# QUANTUM PROCEED — Execution Protocol

A structured, human-in-the-loop workflow for high-quality task execution.
Invoke this whenever the user signals `[HOW PROCEED]`, says "quantum proceed",
or starts a non-trivial task that touches code, architecture, or research.

---

## THE PROTOCOL (6 Phases)

### PHASE 1 — Research: Check ALL Sources

Before touching a single line of code or forming opinions, saturate your
context with everything relevant.

**Do all of these that apply:**

- Read every file, doc, or URL the user referenced in the request
- Search for related issues, PRs, changelogs, README sections, inline comments
- If the topic has external dependencies (libraries, APIs, frameworks), check
  their official docs, changelogs, and known gotchas
- Look for prior art in the codebase: similar features, patterns, conventions
- Read `docs/agents/README.md` to find the documents this task needs, and
  `docs/adr/README.md` for decisions that are still open
- If there's ambiguity about requirements, note it — don't resolve it silently

**Output:** A concise "Sources Consulted" mental inventory. You don't need to
narrate this phase exhaustively — just note any surprising findings.

---

### PHASE 2 — Codebase Audit

Get a real picture of the current state before proposing anything.

**Do:**

- Map the directory structure relevant to the task (`ls`, `find`, `tree`)
- Read the key files end-to-end — don't skim
- Identify: existing patterns, naming conventions, test infrastructure, CI
  config, env/config setup
- Note technical debt, fragile areas, or anything the plan must not break
- Identify where the new work fits and what it might conflict with

**Anti-patterns to avoid:**

- Assuming file contents without reading them
- Skipping test files ("I'll check those later")
- Missing implicit dependencies (shared utils, base classes, middleware)

---

### PHASE 3 — QUANTUM THINKING

This is the deep analysis phase. Think before you plan.

**Process:**

1. **Decompose** — Break the problem into its smallest independent concerns
2. **Challenge assumptions** — List what you're assuming; flag which are risky
3. **Generate alternatives** — Produce at least 2–3 distinct approaches
4. **Evaluate trade-offs** — For each: complexity, risk, reversibility, fit
   with existing conventions
5. **Identify unknowns** — What could blow up the plan? What's unclear?
6. **Select a direction** — Pick the best approach and explain _why_

> "Quantum" = superposition of possibilities collapsed by rigorous reasoning.
> Don't just think of the first solution. Think of the solution space first.

---

### PHASE 4 — Plan

Produce a concrete, numbered, reviewable plan.

**Format:**

```
PLAN: <task title>

Context:
  - <1–3 sentences on what exists and why this plan is needed>

Approach: <name of chosen direction>
  Why: <1–2 sentences on why this was chosen over alternatives>

Steps:
  1. [FILE/AREA] Action — brief description
  2. [FILE/AREA] Action — brief description
  ...

Risks & Mitigations:
  - Risk: <X> → Mitigation: <Y>

Out of scope (will NOT be touched):
  - <list anything explicitly excluded>

Open questions (need human input):
  - <any blockers or decisions that require the user>
```

Keep it skimmable. No novel prose. Use the structure above every time.

If the work changes behavior, capture the approved plan as an OpenSpec change
(`openspec-propose`) instead of keeping it only in the conversation.

---

### PHASE 5 — Human Approval Gate

**STOP. Do not execute yet.**

Present the plan and say:

> "Here's my plan. Please review and either:
>
> - **Approve** — I'll proceed as written
> - **Refine** — Tell me what to change and I'll revise before executing
> - **Redirect** — If this is going the wrong direction, let me know"

Wait for explicit approval or refinement. Do not proceed on silence.
If the user provides refinements, revise the plan and re-present it.
Repeat until approved.

---

### PHASE 6 — Execute with Incremental Check-ins

Once approved, execute the plan step by step.

**Rules:**

- Follow the plan's numbered steps in order
- After each logical "chunk" (not necessarily every single step), briefly
  surface what was done and what's next
- If you encounter something unexpected mid-execution (a file is different than
  expected, a test fails, an assumption was wrong), **pause and report** before
  continuing
- At natural midpoints, ask:
  > "Completed steps 1–3. Anything you want to adjust before I continue?"
- After full execution, run a self-check:
  - Do all relevant tests pass?
  - Is anything left uncommitted or incomplete?
  - Were any open questions from the plan left unresolved?
- Close with a summary: what was done, what was skipped, any follow-up items

---

## QUICK REFERENCE

```
Phase 1  →  Research: read ALL relevant sources
Phase 2  →  Codebase: audit before touching
Phase 3  →  Quantum Thinking: decompose → alternatives → trade-offs → decide
Phase 4  →  Plan: structured, numbered, skimmable
Phase 5  →  STOP → present plan → wait for human approval
Phase 6  →  Execute: step by step, incremental check-ins, self-check at end
```

---

## WHEN TO RE-TRIGGER THIS SKILL MID-TASK

If at any point during execution you discover:

- A major assumption in the plan was wrong
- The scope has grown significantly
- A risk from the plan materialized

→ **Pause execution**, report the finding, return to Phase 4 with a revised
plan, and go through the approval gate again (Phase 5) before continuing.

---

## TONE GUIDELINES

- Be direct. No filler.
- Surface uncertainty explicitly — never hide it.
- When waiting for approval, make the choices clear and binary where possible.
- Prefer "I need your input on X before proceeding" over silent assumptions.
