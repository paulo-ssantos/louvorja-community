# Self-hosted Supabase

Which services we use: `docs/agents/architecture.md#supabase-services`. Our setup and its install steps: `infra/supabase/README.md`, only on the project owner's computer. `infra/` is private: never commit or link to it. Gateway: decision 0020. Files in MinIO: decision 0021. In production in Coolify since 2026-12-27.

## Upstream changes

- Envoy replaced Kong as the default gateway in August 2026. Kong and MinIO files are marked for removal. Older guides assume both.
- Coolify's template differs from the official setup: files on a MinIO fork, a different Postgres version, shared-secret tokens, and the data API, Storage and Studio on the public address.

## Containers

- Changing `ENVIRONMENT_NAME` changes the emails folder and the name in Studio.
- Two environments on one server need different shared networks. On one network, `community-api` and `supabase-db` lead to both: half of production's requests were answered by development.
- The connection pooler is what publishes port 5432. Without it, Postgres stays private.
- `log_min_messages=fatal` in the usual setup hides errors too. `log_statement=none` keeps passwords out of the log without that.
- With files in MinIO, Storage gives imgproxy a signed MinIO address. `IMGPROXY_ALLOWED_SOURCES` must be MinIO's address, not `local://`.
- Coolify gives every container all settings (`env_file`), so an empty or leftover setting replaces an image's own default. An empty `POSTGRES_HOST` broke the database's first start halfway. State such values in the compose file, and rehearse with Coolify's rendered compose and `.env`.
- Start from an empty Docker Compose resource, not from Coolify's Supabase template: its settings and files stay behind after pasting ours.
- Coolify's `.env` does not contain `COOLIFY_ENVIRONMENT_NAME`, so do not use it in a folder path: it becomes empty. Read in its source, not run.
- After changing a domain through Coolify's API, the generated file keeps the old one until the service restarts. Changing it also changes the issuer in people's tokens.
- A command in Coolify's scheduled tasks can have at most 255 characters. A longer one answers 500 "Server Error".
- Coolify refuses a folder path whose setting has no default. Read in its source, not run.

## Envoy gateway

- The project owner chose Coolify's configuration over a short one of our own. Change only the parts marked `Community`.
- Port 8000 serves both the public address and Studio. Studio answers only to the host `localhost:54323`, which Coolify's proxy never forwards. Never give the service that domain.
- Coolify's last route sends everything unknown to Studio's login. Our 404 route must stay after Studio's.
- `/auth/v1/` needs the header `apikey`, also for sign-in. Supabase's client sends it.
- Envoy stops an answer after 15 seconds by default. Keep `timeout: 0s` on routes that carry files.
- Coolify's proxy answers 404 to everything for about two seconds after a start, which looks like "blocked". The owner's check script waits for Auth first.
- Coolify keeps its own copy of `content:` files. Pasting a new compose file does not change them: edit them in its storage page or API. It refuses for files mounted with `read_only: true`, so do not use that.
- The address goes through Cloudflare for now, so Auth sees Cloudflare's address and all visitors share one sign-in limit. Fix that before opening sign-up.

## Storage and S3 tools

- S3 tools must use region `us-east-1` (`STORAGE_S3_REGION`), not `SERVER_REGION`. Any other fails with `SignatureDoesNotMatch`, which looks like a wrong key.
- Without `STORAGE_PUBLIC_URL`, Studio's uploads continue at `localhost:8000` and fail. With it, S3 tools work only through the public address: any other gives `SignatureDoesNotMatch`.
- Coolify's Traefik stops any request that takes over 60 seconds to send. Envoy does not.

## Emails

- Auth keeps an email text in memory, including the default one it used when the file was missing. Restart Auth after adding or changing a file.
- If the file is missing, the custom subject is ignored too.

## Webhooks

- `pg_net` gives every login access to schema `net`. `roles.sql` takes it away. Recreating the extension gives it back.
- Take away only the schema's `USAGE`. Also removing `EXECUTE` breaks webhooks, and then every insert into a table that has one.
- A webhook to an address that does not answer does not block the insert.

## Studio

- It must connect as `supabase_admin`. `postgres` cannot manage extensions while `supautils.privileged_extensions` is empty, and that setting cannot differ per user.
- `supautils.disable_program` does not stop a superuser, so whoever opens Studio can run programs in the database container.
- Studio's server calls Auth and Storage through one address (`SUPABASE_URL`). Without a gateway that has both, its Users and Storage pages fail.
- Keep `PG_META_DB_USER=disabled` on `supabase-meta`. The gateway publishes the helper at `/pg/` to the service key, and Coolify gives it the database password. The user that does not exist is what stops SQL from the internet. Studio sends its own connection.
- Studio and postgres-meta have no login. Keep them off Coolify's shared network: leave "Connect To Predefined Network" off, because it adds every service.

## Tokens

- Self-hosted Supabase signs with a shared secret by default. `JWT_KEYS` with one `ES256` key switches people's tokens to a key pair.
- Auth then rejects Coolify's service key with 403 `bad_jwt`, because that key uses `HS256`. `GOTRUE_JWT_VALID_METHODS=ES256,HS256` fixes it.
- Without `GOTRUE_RATE_LIMIT_HEADER`, Auth silently applies no limits per address.
- Never give the API `JWT_JWKS`: it also contains the shared secret. Read the public keys from Auth's `/.well-known/jwks.json`.

## Covers through imgproxy

- Ask Storage for `format=webp`. No format returns a large PNG, and `format=jpeg` is rejected with 400.

## Backups

- Dump the database first, then copy the files, so every record's file exists in the copy.
- The files are in the volume `supabase-minio-data`, in MinIO's own format. Restoring it was not tested.
- Include the `auth` and `storage` schemas, not only `app`.
