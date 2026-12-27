# 0021: Keep files in S3-style storage on our server

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

Supabase Storage can keep files directly on the server's disk or in S3-style storage. Coolify's template uses MinIO for the second. Moving files from one to the other later means copying all of them.

MinIO itself is no longer maintained. The template uses Silo, a maintained fork.

## Decision

Storage keeps files in MinIO, through Silo, on our server. Tools such as `rclone` can reach the files through the gateway with the S3 keys, which open every bucket.

## Alternatives

- **Files on the server's disk.** One container less, and it worked in a local test. The owner prefers S3-style storage.

## Consequences

- Moving to another S3 service later is a copy between two services of the same kind.
- One more service to update. The template's version was older than security fixes that Silo rates as critical, so follow its releases.
- It is still one copy on one server. Backups are as necessary as before.
