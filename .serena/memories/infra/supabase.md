# Self-hosted Supabase

Which services we use: `docs/agents/architecture.md#supabase-services`. Gateway and installation method are open decisions. Tested locally, never on the real server.

## Upstream changes

- Envoy replaced Kong as the default gateway in August 2026. Kong and MinIO files are marked for removal. Older guides assume both.
- Coolify's template differs from the official setup: files on a MinIO fork, a different Postgres version, shared-secret tokens, and the data API, Storage and Studio on the public address.

## Minimal setup (Postgres, Auth, Storage, imgproxy)

- Leaving out `webhooks.sql` also requires removing the `supabase_functions_admin` line from `roles.sql`, or Postgres does not start.
- The connection pooler is what publishes port 5432. Without it, Postgres stays private.

## Tokens

- Self-hosted Supabase signs with a shared secret by default. Switch to key pairs before the first real user (read in its guide, not tried).
- Never give the API `JWT_JWKS`: it also contains the shared secret. Read the public keys from Auth's `/.well-known/jwks.json`.

## Covers through imgproxy

- Ask Storage for `format=webp`. No format returns a large PNG, and `format=jpeg` is rejected with 400.

## Backups

- Dump the database first, then copy the files, so every record's file exists in the copy.
- Storage keeps each file's content type in extended attributes. `cp`, or `rsync` without `-X`, loses them and covers stop displaying. `restic` keeps them.
- Include the `auth` and `storage` schemas, not only `app`.
