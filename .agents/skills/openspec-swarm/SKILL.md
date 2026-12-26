---
name: openspec-swarm
description: Implement an OpenSpec change with a team of parallel agents, then review it with two independent reviewers - dead code and quality checks. Use when the user says "openspec swarm" or "opsx swarm", or asks to parallelize or dispatch an agent team for a change's tasks.md. The scaled-out version of openspec-apply-change.
license: MIT
compatibility: Requires the openspec CLI, git, and an agent that can run helper agents in parallel.
metadata:
  author: louvorja-community
  version: "1.0"
---

# OpenSpec swarm

Implement a change with several agents at once, then have two independent reviewers check it.

Use it when `tasks.md` has enough independent work to divide. For a change with one or two task groups, `openspec-apply-change` is cheaper and better: say so and stop.

**Input:** `<change-name> [orchestrator=<model>] [executor=<model>] [reviewer=<model>]`

| Role | Default model | Responsibility |
| --- | --- | --- |
| Orchestrator | The current session's model | Divides the work, holds back irreversible steps, verifies every claim, owns `tasks.md`, decides what to accept or defer |
| Executor | A fast coding model (`sonnet` in Claude Code) | Implements its assigned tasks in its own files. Never decides |
| Reviewer | The strongest model available (`opus` in Claude Code) | Two of them, at the same time: one for dead code and over-engineering, one for quality checks |

**Where it stops:** after the review findings are handled. It does not sync specs, archive, commit or push.

**Running helpers:** use your agent's own way to start helper agents and message them. In Claude Code, that is the `Agent` tool with `run_in_background` and `SendMessage`. If your agent cannot run helpers in parallel, say so and offer `openspec-apply-change`.

---

## Phase 0: Prepare

1. **Read every memory.** Start with `.serena/memories/core.md`, then read all the others, not a selection. Use Serena if it is connected (`activate_project`, `initial_instructions`, `list_memories`, `read_memory`), or read the files directly. A skipped memory is how a known trap gets repeated.
2. **Read the rules.** `AGENTS.md`, `docs/agents/README.md`, and the guides it lists for the areas this change touches.
3. **Choose the change.** If no name was given, infer it from the conversation. If that is unclear, run `openspec list --json` and ask. Announce `Using change: <name>`.
4. **Load it.**

   ```bash
   openspec status --change "<name>" --json
   openspec instructions apply --change "<name>" --json
   ```

   Read every file in `contextFiles`, plus files that `design.md` links. Follow `context`, `operationGuidance` and any `lifecycle` actions as `openspec-apply-change` describes. If the state is `blocked`, suggest `openspec-continue-change`. If it is `all_done`, suggest `openspec-verify-change`. Stop in both cases.
5. **Record the starting point.** Run `git status --short` and `git log --oneline -5`. You need a clean "before" to tell new problems from old ones. If there are uncommitted changes, show them and ask how to proceed.

---

## Phase 1: Plan the division

The orchestrator does this alone. Write all five lists before starting any helper, and show them to the user.

### 1a. Who owns which files

Group tasks into lanes by app or folder, and list the exact files each lane owns. **Two lanes never own the same file.** This list is what makes parallel work safe.

Some files are touched by almost every lane. The orchestrator owns them:

- `package.json` at the root, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`, and shared configuration
- `db/sqitch.plan`, because the order of its lines matters
- generated files, such as `openapi.json` and database types
- `tasks.md`

Only the orchestrator installs packages. Executors report the packages they need. Two installs at once can corrupt the lock file.

### 1b. What must wait

Put lanes in waves. A lane that needs another lane's result goes in a later wave, and starts only after the earlier one is verified. If almost everything must wait, a swarm does not help: use `openspec-apply-change`.

### 1c. Files that no task mentions

`tasks.md` will miss some files. Find the affected files a second way and compare:

```bash
# for a change that renames or removes something, search for the term itself
git grep -ln "<key-term>"
```

Every file found that no lane owns must be assigned, or owned by the orchestrator. Look especially at:

- examples in API descriptions, which type checks do not cover
- test data and helpers used by other features
- the pt-BR and es translation files, which must change together
- documents and memories that describe the old behavior

### 1d. Traps: code that must survive although it looks dead

List anything an executor might helpfully delete, and what would break. Typical cases here:

- a field in a published API version that only old distros read
- a database setting or permission that looks redundant but closes a hole
- a dependency exception or lint exception with a written reason

Each trap goes in a visible box in the executor's instructions, and in the dead-code reviewer's do-not-flag list.

### 1e. Steps that cannot be undone, and steps that belong to the owner

List anything destructive or visible outside this computer: changes to a real database, data deletion, pushes, repository settings, releases, calls to outside services.

- **Write them, never run them.** An executor prepares the file or command and stops. The orchestrator inspects it line by line and hands the exact command to the user.
- **The only database anyone may use is this repository's local container.** Only the orchestrator and the quality reviewer use it.
- **Never assign a task marked `Owner:`.** List it for the user instead.

---

## Phase 2: Start the executors

Start all lanes of a wave in one message, in the background, each with a name such as `exec-<lane>`. Every executor's instructions contain:

```text
FIRST read: openspec/changes/<name>/tasks.md (your scope: tasks X.Y to X.Z ONLY),
design.md and the files it links, the relevant specs, AGENTS.md, and these guides:
<guides from docs/agents/ and memories for this lane>

YOU OWN EXACTLY THESE FILES. Touch nothing else, because other agents own the rest:
  <explicit file list>

YOUR TASKS: <the tasks' exact text, one per line, including each "Check:">

<trap boxes from 1d, if any>

HARD LIMITS
- Do not run the full lint, tests or build. A reviewer does that. Run a task's own
  check only if it is listed here: <allowed commands, or "none">
- Do not install packages. Report the ones you need, with the reason.
- Do not edit tasks.md or any file the orchestrator owns.
- Do not run anything that cannot be undone, and do not start or use a database.
- Do not commit, push, or start helpers of your own.
- Do not settle an open decision or invent a limit. Stop and report it.
- Follow docs/agents/principles.md. Remove imports your change leaves unused.

REPORT: each task done, the edits in each file, the exact output of every command you
ran, packages you need, and anything you chose NOT to do. If you are not certain, say
so. An honest unknown is worth more than a confident guess.
```

---

## Phase 3: Collect and verify

Never trust a report by itself.

- **An executor stopped without a report.** Look at the files first (`git status --short`, targeted searches) to see whether the work happened. Then ask the same executor to resend its report without redoing the work. Do not start a new one: it would repeat the work and may answer differently.
- **Check every claim yourself.** For each "I confirmed X", run the check. A report can be honest and still incomplete.
- **Compare the numbers.** Changed files and test counts should move by the amount you expect. A difference you cannot explain is a lead.
- **Check ownership.** Compare the changed files with the list in 1a. An edit outside a lane needs a reason or gets undone, after looking at it.
- **Confirm that every executor has stopped writing** before the next wave or the review. The quality reviewer may change files.

Update `tasks.md` yourself. Run each task's `Check:`, then mark it and add `Result:` with what really happened. If a check finds a problem that already existed, record the proof instead of quietly marking it or widening the change.

---

## Phase 4: Review

Start both reviewers in one message, in the background.

### Reviewer A: dead code and over-engineering (read only)

Judge each case individually:

1. **Code nothing calls.** Separate "used only by other dead code" from "really used", and follow the whole chain.
2. **Functions called once**, not counting tests. Does the function name a useful idea, or is it a pointless step?
3. **Repeated checks** for states that were already excluded.
4. **Over-engineering added by this change:** extra layers, settings, test scaffolding, or tests that repeat existing ones. For any "it guards against a regression", ask what breaks without it.
5. **Leftovers:** unused imports, old test data, and comments, documents or memories that describe removed behavior.

Limits: respect the proposal's **Out of Scope**. Do not flag the traps from 1d. Mark each finding **BLOCKING**, **SHOULD FIX** or **FOLLOW-UP**. Say which categories had nothing, instead of filling them. Do not run the full checks.

### Reviewer B: quality checks (may fix, within limits)

Run the commands in the `task_completion` memory, in full. Report pass or fail with the real output, and every file changed with the cause.

It may fix failures **caused by this change**, at the cause. It must not silence a tool: no disable comments, no `any`, no unchecked casts, no weakened or deleted tests. If the compiler seems to demand such a cast, the types are wrong: find the real problem, or stop and report.

It must not touch the traps from 1d, `tasks.md`, or database changes that already reached `development`. It never uses a database other than the local container.

**Look at running programs, stop none.** Report a development server or watcher that could rewrite generated files. The user may be using it.

---

## Phase 5: Decide on the findings

The orchestrator accepts or defers each finding, and says why:

- Does it change behavior, or only tidiness?
- Did this change cause it? Prove older problems with `git show HEAD:<file>`.
- Would fixing it go beyond the proposal? Then ask the user.
- If a reviewer proves you wrong, say so and change course.

Apply accepted fixes yourself, then **run the checks again**. Never report a pass from before your last edit.

Record each deferred item in the change's `design.md`, because reports disappear and that file is archived. If a scenario stays untested on purpose, write why, and what would make the test necessary.

---

## Phase 6: Hand over

Report:

- the check results, with real numbers, and which needed a fix
- the most important rule in this change, proven by a command and not by a claim
- progress in `tasks.md`, including anything not fully met
- **steps not taken**, with the exact commands, and the tasks that belong to the owner
- deferred items, and where they are recorded
- the one thing in the changes that looks wrong but is right, usually a trap from 1d

Suggest `openspec-verify-change`, then `openspec-archive-change`.

---

## Guardrails

- **Executors execute. The orchestrator decides.**
- **No shared files between lanes.** Overlaps corrupt work silently.
- **The orchestrator owns `tasks.md`, shared configuration and installs.**
- **Never run a step that cannot be undone.** Write it, inspect it, hand it over.
- **Verify, do not trust.** Every claim gets its own check.
- **Never stop a program the user may be using.**
- **A search result is not a defect** until you know whether it was there before.
- **Report faithfully.** Show failures, name skipped steps, and never claim a check you did not run.
