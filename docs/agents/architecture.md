# Architecture

The only description of how the system fits together. Status: the gateway, Supabase and the API run in production, but the API has no features yet. The website is not deployed. The main choice is recorded in [decision 0006](../adr/0006-nestjs-is-the-only-application-api.md).

## Overview

```text
 Browser ───────► Vercel: Nuxt website
    │                  │ (server rendering)
    │                  │
    ▼                  ▼
┌─────────────────────────────── VPS ───────────────────────────────┐
│  Envoy gateway: the only public entry                             │
│    ├── /auth/v1/ ──► Supabase Auth                                │
│    ├── /api/v1/  ──► NestJS ──► Postgres (records)                │
│    │                        └─► Supabase Storage (files)          │
│    └── /storage/v1/ ► Supabase Storage, for maintenance only      │
└───────────────────────────────────────────────────────────────────┘
    ▲
    │ public reads, no account
 Distros: Piano first
```

| Address | Leads to |
| --- | --- |
| `https://louvorja-community.com.br` | The website |
| `https://api.louvorja-community.com.br` | The gateway. The API is at `/api/v1/`, sign-in at `/auth/v1/` |

There is only a production environment for now.

## Request paths

| Caller | Path | Notes |
| --- | --- | --- |
| Browser | Vercel | Pages and assets |
| Browser | Gateway → Supabase Auth | Sign-in, refresh and sign-out only, with Supabase's public key |
| Browser, website server, distro | Gateway → NestJS | All application data. Public reads need no token or key |
| NestJS | Postgres and Storage | Private network only |

The website uses the same public API as the distros. It has no private shortcut.

## Trust boundaries

- **The gateway is the only public entry to the server.** It is [Envoy](../adr/0020-use-envoy-as-the-public-gateway.md), behind Coolify's proxy, which handles certificates. NestJS, Postgres and Supabase's services are reachable only through it. Studio is not reachable from the internet.
- **Supabase's service key opens every account and file, from anywhere.** The gateway publishes Auth's administration and Storage to whoever has it. The website and the distros use only the public key and the API.
- **Supabase says who someone is. NestJS decides what they may do.** NestJS checks the token's signature, issuer, audience, expiry and subject. It ignores roles or identities claimed by the client.
- **The API only receives access tokens.** It never receives refresh tokens or service credentials from a browser.
- **Secrets stay on the server.** Database credentials, service keys and signing keys never reach Vercel or a browser bundle.
- **The API's database user has only the permissions it needs.** Migrations use a different user. Supabase manages its own schemas.
- **CORS is not permission.** It allows the website's address, and the API still checks every protected action.

## Song files and covers

Community hosts song files with audio ([decision 0003](../adr/0003-host-song-files-including-audio.md)). Storage buckets are private, and every download first checks that the collection is visible.

Covers are stored as `.bmp`. The API serves them as WebP, converted on request by imgproxy, Supabase's image service. A real 75 KB cover became 5 KB in a local test. Some 32-bit `.bmp` files become invisible when converted, because their unused fourth byte is zero, so uploads must detect and correct them.

Whether file contents then pass through NestJS or go directly to storage is an [open decision](../adr/README.md#open-decisions). Measure real files on the real server before choosing. Until then, do not send clients to a storage address.

## When something fails

- **The server goes down:** the catalog, sign-in and downloads stop. Songs already imported keep working in every distro.
- **Storage and the database disagree:** a file without a record is cleaned up later. A public record must never point to a missing file. See [Patterns](patterns.md#storing-files).

## Supabase services

| Service | Use |
| --- | --- |
| Postgres, Auth | Needed |
| Storage, keeping files in MinIO | Needed. Why MinIO: [decision 0021](../adr/0021-keep-files-in-s3-style-storage.md) |
| nginx | Needed, to give Auth our own email texts |
| imgproxy | Needed, to convert covers |
| Envoy | Needed. The public gateway for Auth, NestJS and future services |
| Studio, with its helper postgres-meta | Needed, to manage the database, extensions, users and files. Only the maintainer reaches it |
| Edge Functions, Realtime, connection pooler, analytics, data API | Not needed. NestJS covers these roles |

The project owner keeps the server's setup files outside the repository. Its nine containers use about 720 MB of memory just after starting, and Studio and its helper take 390 MB of that. Startup, sign-in and storage were checked in production. Restart was checked only locally, and upgrades and our API behind the real gateway not yet.

It changes four defaults that must stay changed:

- **Tokens are signed with a key pair**, not the shared secret. The API needs only the public key, and must accept only `ES256`. The shared secret still signs Supabase's internal service key.
- **The API's database user cannot manage extensions.** By default, Supabase's Postgres image let any login create or remove them in a local test. An empty `supautils.privileged_extensions` stopped it. Studio still can, because it connects as the database's superuser.
- **The API's database user cannot call other addresses.** Studio's webhooks need the `pg_net` extension, which otherwise lets any login reach the server's private services from SQL.
- **The first start does not log passwords.** Supabase's Postgres image otherwise writes its administrator password to the log. `log_statement=none` stopped it.

## Prove before launch

- From outside the server, nothing private opens without a key, and Studio cannot be found.
- Sign-in, refresh, sign-out and redirects work from the real website address.
- A shared collection page renders without JavaScript or an account.
- The database and files can be restored together, and records still match files.
