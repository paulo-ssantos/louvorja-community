# Louvor JA Community architecture

Status: proposed engineering direction. The workspace and routing below are designs, not an implemented or tested deployment. [Product vision](../product.md), [MVP scope](../mvp.md), and [Architecture direction](../architecture.md) give the product context. See [Principles](principles.md) for design rules and [Patterns](patterns.md) for implementation defaults.

## MVP and recommendation

Ship one curated collection and one agreed distro integration first. A shared link opens an indexable catalog page without signing in. A volunteer can see the ordered tracks, variants, provenance, and version-specific compatibility, then obtain an authorized artifact. The partner distro uses the same anonymous read API for discovery and imports a local copy; local projection must continue without the API. Start with basic Postgres search. Do not build universal SLJA conversion, self-service submissions, Q&A, or the project hub for this release.

Use a Turborepo workspace with a Vercel web app and one modular NestJS app on the VPS that runs self-hosted Supabase. Nest is not internet-addressable directly. This avoids a second application backend and lets the catalog, permissions, and publication rules have one owner. A VPS or gateway failure can still take the whole catalog offline, and hosted downloads would compete for bandwidth with API and Auth traffic; keeping projection local and testing restores are more useful now than adding distributed services.

**Recommend Vue 3 + Nuxt, provisionally.** Nuxt can render public catalog pages as HTML with canonical URLs and share metadata on Vercel. Vue already exists in the Violin reference, which may reduce context switching for maintainers who work across both products; it does not imply that UI code is shared or that Violin is the chosen partner. React + Next.js is a sound alternative with tighter Vercel integration and the same catalog rendering capabilities. Choose it instead if the web maintainers are stronger in Next.js or a minimal Nuxt preview cannot meet rendering and deployment needs. Confirm maintainership and prove one anonymous detail page renders and returns correct not-found and metadata behavior before committing to the framework. Neither choice changes the distro contract.

## Proposed Turborepo layout

| Path | Owns | Must not own |
| --- | --- | --- |
| `apps/web` | Pages, public server rendering, accessibility, browser session UX, and a typed Nest HTTP client. | Authorization or publication rules, database access, storage credentials, or a second application API. |
| `apps/api` | Nest feature modules, HTTP contracts, identity verification, permissions, catalog and publication state, app migrations, and private Postgres/Storage integration. | Supabase session issuance or web-specific page state. |
| `packages/api-contracts` (when web consumes it) | Browser-safe types generated from the API's OpenAPI description. | Nest runtime, ORM types, server config, storage SDKs, or secrets. |

Keep SLJA inspection server-local until a real second consumer needs the same parser. Do not bring distro checkouts or the reference tree into the workspace graph. Share code only when it has a named owner and real consumers. Depend on package entry points, not another app's source tree. Turborepo coordinates builds and checks; web and API remain independently deployable. The web build must not depend on a live VPS.

In Nest, the catalog feature owns collection identity, ordered tracks and variants, revisions, artifact references, and publish/withdraw rules. Keep curation in that feature instead of giving it a separate service or data store. The identity integration verifies Auth-issued credentials; app permissions belong to Nest and app-owned data. A concrete media adapter hides Storage mechanics, not publication policy. Add a profile feature only if there is an actual profile workflow. Use feature-owned services for cross-feature operations rather than reaching into another feature's tables; use explicit constructor dependencies and keep the graph acyclic.

## Request paths and trust boundaries

| Caller and route | Destination and responsibility |
| --- | --- |
| Browser → Vercel | Web HTML and assets. Public page rendering fetches the same anonymous API as the distro client, without privileged credentials. |
| Browser → Kong → standard Supabase Auth paths (normally under `/auth/v1/`) | Supabase Auth handles the chosen sign-in, refresh, sign-out, and any required callbacks. Enable only the standard routes needed by those flows; admin operations must not become public through a blanket prefix. |
| Browser, Vercel renderer, or distro → Kong → Nest application API (proposed `/api/v1/`) | Nest handles all application data and media. Public listing, detail, and published media need no sign-in or app token. Every curator operation requires a verified identity and server-side permission. |
| Nest → Postgres and Supabase Storage on private VPS networking | Postgres holds app records and integrity constraints. Storage holds avatar and thumbnail bytes; private buckets and narrowly scoped server credentials by default. |

Kong is the only public backend ingress, over HTTPS. Do not bind Nest, Postgres, Storage, Kong administration, or Supabase internal services to internet-facing ports. Use explicit route allowlists; do not expose Supabase REST/PostgREST, GraphQL, raw Storage, Realtime, Edge Functions, or Studio/admin through the public origin. Do not attach an inherited Auth API-key requirement to anonymous catalog routes. CORS permits the intended production web origin and only explicitly approved preview origins; it does not substitute for authorization. Configure Auth redirect origins separately and verify against the pinned self-hosted release.

The browser uses Supabase for Auth only. It presents the Auth access token to Nest on protected calls, not refresh tokens or service credentials. Nest verifies the token with a supported mechanism for the deployed signing configuration (prefer issuer JWKS for asymmetric signing where available), including signature, expected issuer and audience, expiry, and a usable subject. The verified subject identifies the actor; current app permissions decide what that actor may do. Reject unverified identity or role headers and never treat a browser-visible Supabase key as user identity. Keep privileged keys, app DB credentials, and signing material off Vercel and out of web bundles. Use a separate app runtime DB role with only required privileges and a distinct migration identity; Supabase manages its own schemas. Database grants and isolation supplement Nest authorization, not replace it.

## Internal services and media

Retain Kong, Auth, Postgres, and Storage. Realtime, vector search, and Edge Functions are not MVP capabilities. An unexposed route is not a removed container: begin with a supported, pinned Compose dependency graph, keep required supporting services private, and remove optional containers only after checking dependencies, initialization and health checks, and proving cold boot, restart, upgrade, and Auth/Storage flows. Do not assume these four services alone form a bootable deployment.

Serve avatars and thumbnails via Nest with size limits; do not send browsers directly to the Supabase Storage origin. SLJA delivery remains open. Prefer an authorized, version-pinned external link for the first collection if the partner can provide one. That is a download from the named source, not an alternate Community data API. If Community hosts the file, authorize redistribution first and serve it through a Nest-controlled download path; prove streaming, device behavior, and VPS bandwidth/storage budgets before committing. Any future direct signed transfer would change the data boundary and needs an explicit decision. See [Patterns](patterns.md#publication-and-object-storage) for consistency and takedown rules.

## Open decisions and launch proof

- Confirm Vue/Nuxt versus React/Next, the first collection and partner distro/version, and whether the catalog links to partner entries, hosts Community entries, or does both. Name the curator and takedown owner.
- Decide SLJA linking versus hosting, redistribution evidence, artifact size and bandwidth limits, and the exact import cases. Confirm whether avatar/profile editing is in the first release; retaining Storage does not require exposing editing or uploads.
- Pin the Supabase release and verify exact Kong path matching, Auth route allowlist, login/session handling and token verifier, redirect/CORS configuration, internal dependencies, and the chosen server DB/Storage access. Confirm the API version prefix and how the partner receives the contract and breaking-change notice.
- Agree on backup cadence, retention, and a restore owner for both Postgres and objects. Before public launch, prove these can be restored together, verify the proposed public and unexposed paths from outside the VPS, and demonstrate an anonymous catalog visit, an authorized publication and withdrawal, and a real authorized import with offline playback on the selected distro version.
