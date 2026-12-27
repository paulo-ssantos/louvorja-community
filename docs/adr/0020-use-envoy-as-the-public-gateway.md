# 0020: Use Envoy as the public gateway

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

Sign-in and our API share one server and need one public entry. Supabase's setup already includes a gateway, Envoy, which replaced Kong in 2026. The server's Coolify proxy receives public traffic and handles certificates.

The project owner manages the server in Coolify, whose Supabase template comes with a complete Envoy configuration.

## Decision

Envoy is the gateway for Supabase Auth, the NestJS API and future services. Coolify's proxy stays in front of it, only for certificates and domains.

Our setup keeps Coolify's Envoy configuration word for word and adds three things: a route to our API, a rule that shows Studio only through an SSH tunnel, and a 404 for everything else. The project owner keeps the setup files outside the repository.

## Alternatives

- **Our own short configuration, which lists what is public.** It worked in a local test, and kept Storage and Auth's administration off the internet. We would maintain it alone, away from what Coolify's users and guides know.
- **Only Coolify's proxy, with rules in labels.** It worked in a local test with one service less. The rules would depend on the proxy's product and version, and be spread over every service.
- **Coolify's template unchanged.** Nothing to maintain, but Studio would be public and our API would have no route.

## Consequences

- Storage and Auth's administration are on the internet, protected by keys. Whoever has the service key controls every account and file from anywhere.
- A service of ours needs a route and a cluster in Envoy's configuration.
- Updates come from Coolify's template, and our three additions must be kept.
- If Envoy stops, sign-in and the API both stop.
