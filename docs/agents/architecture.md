# Architecture

The only description of how the system fits together. Status: proposed, not deployed. The main choice is recorded in [decision 0006](../adr/0006-nestjs-is-the-only-application-api.md).

## Overview

```text
 Browser ───────► Vercel: Nuxt website
    │                  │ (server rendering)
    │                  │
    ▼                  ▼
┌─────────────────────────────── VPS ───────────────────────────────┐
│  Kong: the only public entry                                      │
│    ├── /auth/v1/ ──► Supabase Auth                                │
│    └── /api/v1/  ──► NestJS ──► Postgres (records)                │
│                             └─► Supabase Storage (files)          │
└───────────────────────────────────────────────────────────────────┘
    ▲
    │ public reads, no account
 Distros: Piano first
```

## Request paths

| Caller | Path | Notes |
| --- | --- | --- |
| Browser | Vercel | Pages and assets |
| Browser | Kong → Supabase Auth | Sign-in, refresh and sign-out only. Never expose administrative routes |
| Browser, website server, distro | Kong → NestJS | All application data. Public reads need no token or key |
| NestJS | Postgres and Storage | Private network only |

The website uses the same public API as the distros. It has no private shortcut.

## Trust boundaries

- **Kong is the only public entry to the server.** NestJS, Postgres, Storage, Kong administration and Supabase's internal services are not reachable from the internet.
- **Kong uses a list of allowed routes.** Supabase's data API, GraphQL, raw Storage, Realtime, Edge Functions and Studio stay private.
- **Supabase says who someone is. NestJS decides what they may do.** NestJS checks the token's signature, issuer, audience, expiry and subject. It ignores roles or identities claimed by the client.
- **The API only receives access tokens.** It never receives refresh tokens or service credentials from a browser.
- **Secrets stay on the server.** Database credentials, service keys and signing keys never reach Vercel or a browser bundle.
- **The API's database user has only the permissions it needs.** Migrations use a different user. Supabase manages its own schemas.
- **CORS is not permission.** It allows the website's address, and the API still checks every protected action.

## Song files and covers

Community hosts song files with audio ([decision 0003](../adr/0003-host-song-files-including-audio.md)). Storage buckets are private, and every download first checks that the collection is visible.

Whether file contents then pass through NestJS or go directly to storage is an [open decision](../adr/README.md#open-decisions). Measure real files on the real server before choosing. Until then, do not send clients to a storage address.

## When something fails

- **The server goes down:** the catalog, sign-in and downloads stop. Songs already imported keep working in every distro.
- **Storage and the database disagree:** a file without a record is cleaned up later. A public record must never point to a missing file. See [Patterns](patterns.md#storing-files).

## Supabase services

Kong, Auth, Postgres and Storage are needed. Realtime, vector search and Edge Functions are not. Start from the supported, pinned Compose setup, and remove a container only after proving that startup, restart, upgrade, sign-in and storage still work.

## Prove before launch

- From outside the server, private services and routes are unreachable.
- Sign-in, refresh, sign-out and redirects work from the real website address.
- A shared collection page renders without JavaScript or an account.
- The database and files can be restored together, and records still match files.
