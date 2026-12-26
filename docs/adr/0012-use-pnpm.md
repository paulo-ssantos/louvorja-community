# 0012: Use pnpm

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

The monorepo needs one package manager that handles several apps and shared packages.

## Decision

Use pnpm workspaces. The exact version is fixed in the root `package.json`, so everyone and CI use the same one. Do not commit lock files from other package managers.

## Alternatives

- **npm.** Already installed with Node.js, but lets a package use dependencies it never declared.
- **Yarn.** Capable, with more configuration to understand.

## Consequences

- Installs are fast and share disk space between projects.
- Undeclared dependencies fail early instead of in production.
- Contributors who only know npm need a short setup note.
