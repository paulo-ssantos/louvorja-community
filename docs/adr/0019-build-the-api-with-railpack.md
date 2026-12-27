# 0019: Build the API with Railpack, and run it with Coolify

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

The API runs on our server, which Coolify manages. Something must turn the repository into a program that Coolify can start.

## Decision

Coolify builds the API with Railpack and runs it. The repository has a short `railpack.json` and no Dockerfile. Everything else about the server is managed in Coolify.

This covers the deployed API only. The local database still runs in Docker.

## Alternatives

- **A Dockerfile.** Full control over the image, but one more file to write, secure and keep up to date.
- **Nixpacks.** Coolify also supports it, but its documentation says Nixpacks is only maintained, and names Railpack as its successor.

## Consequences

- Railpack takes the Node.js and pnpm versions from `package.json`, so they are written once.
- Coolify marks its Railpack support as beta, and Railpack says that the format of `railpack.json` may change.
- The image is larger than one made by hand, because it holds the whole repository and its development tools.
