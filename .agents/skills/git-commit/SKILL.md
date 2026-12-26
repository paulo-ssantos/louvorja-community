---
name: git-commit
description: Review the whole working tree, check it for secrets and leftovers, group the changes into meaningful commits, and commit with the user's approval. Use when the user asks to commit, says "git commit", or wants changes organized into commits.
license: MIT
metadata:
  author: paulo-ssantos
  version: "1.0"
---

# Git commit

Turn the current working tree into small, meaningful commits, with the user in control.

## 1. Ask for the mode

Ask first, and wait for the answer:

> **YOLO** (I commit everything once you approve the plan) or **Approval** (you approve each commit)?

The commit plan needs approval in both modes.

## 2. Check the branch

- Run `git status` and `git branch --show-current`.
- Never commit to `main`. Work goes to `development` or a branch created from it.
- If the branch is wrong, say so and propose a branch name before continuing.

## 3. Audit before staging

Look at staged, unstaged and untracked files.

**Stop if you find a possible secret:** keys, tokens, passwords, private keys, credentials inside a URL, or a real `.env` file. Agent settings files count too, because an approved command can store a token in them. Report the file and line without printing the value. Do not commit anything until it is resolved.

**Ask about files that do not belong:** build output, dependencies, logs, editor and system files, temporary files, or anything under `reference/`.

**Song files need a reason.** Commit an `.slja`, audio or cover file only if it was generated for tests or is cleared for redistribution.

## 4. Propose the plan

Read `git log -n 20` and follow its style. Group by purpose, not by folder. Keep unrelated changes apart, and keep a change together with its tests and documentation.

```
Commit 1: type: short purpose (files)
Commit 2: type: short purpose (files)
```

Ask **"Approve this plan?"** and wait.

## 5. Commit

Message format:

```
type: short description in the imperative

- why this change was needed
- what changed that a reader would not guess from the diff
```

- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, `chore`.
- Add a scope only when it helps, such as `feat(api):`.
- Add trailers only if the user, the repository history or your own configuration asks for them.
- Stage files by name. Do not use `git add .`.
- In Approval mode, show each message and its files, and wait for a yes.

## 6. Finish

Show the new commits and anything left uncommitted. Do not push unless the user asks. If a hook fails, report it and fix the cause. Never skip hooks.
