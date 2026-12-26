# Nest API onboarding map

**Status: proposed, not implemented.** There is no `apps/api` in this workspace yet. The tree and route example below show where the first catalog slice would go, not a scaffold or a deployed contract. Reference checkouts are not part of the app.

Read the engineering [Architecture](../engineering/architecture.md) for system boundaries, [Principles](../engineering/principles.md) for ownership rules, and [Patterns](../engineering/patterns.md) for implementation and test defaults.

## Proposed tree

```text
apps/api/
├── src/
│   ├── main.ts                         # Nest bootstrap and global HTTP validation
│   ├── app.module.ts                   # Composes modules and wires app-wide guards
│   ├── config.ts                       # Validated startup configuration
│   ├── catalog/                        # First feature; owns curation and publication
│   │   ├── catalog.module.ts           # Wires feature providers and explicit exports
│   │   ├── catalog.controller.ts       # Routes and HTTP translation
│   │   ├── catalog.dto.ts              # Runtime input validation and explicit output shapes
│   │   ├── catalog.service.ts          # Use cases, permissions, and transaction boundaries
│   │   ├── catalog.queries.ts          # Only if feature-local SQL warrants extraction
│   │   ├── catalog.spec.ts             # Unit tests for rules and mapping
│   │   ├── catalog.integration.spec.ts # Real Postgres, constraints, and concurrent writes
│   │   └── catalog.http.spec.ts        # Nest HTTP contract, validation, and authorization
│   ├── identity/                      # Supabase access-token verification and actor guard
│   └── storage/                       # Concrete private Storage adapter when first needed
└── migrations/                        # Versioned changes to app-owned Postgres schemas
```

## Follow a catalog request

- **Anonymous read:** The browser, Vercel renderer, or distro calls Kong (illustratively, `GET /api/v1/catalog/collections/:id`). Kong forwards the allowlisted app route to private Nest without requiring an Auth API key. Nest validates the identifier on this explicitly public route, and the controller calls the catalog service. The service reads only the current published revision and maps it to explicit response fields; draft and withdrawn records and ineligible artifacts stay hidden. Public media follows the same visibility rule before Nest reads private Storage.
- **Curator publish:** The browser signs in or refreshes through Kong → Supabase Auth via the required routes under `/auth/v1/`. It presents the access token, not the refresh token, on the protected Kong → Nest call. The identity guard verifies the token; it does not decide who can publish. The controller passes the verified actor and validated input to the catalog service. The service checks current curator permission and publication readiness. It locks and checks, or uses a conditional write, to enforce scope and expected state while committing the public revision selection and audit record together. Withdrawal clears the selection without reviving an older revision.

Kong is the only public backend ingress. Nest fails closed unless a route is explicitly anonymous; clients never reach Postgres, raw Storage, or Supabase's data API directly.

## Ownership and imports

- Controllers and DTOs own the HTTP boundary, not policy. The catalog service owns use cases; Postgres constraints protect durable invariants. Keep catalog queries in the feature, and keep Storage mechanics in the adapter, not the publication decision. App migrations use a separate migration identity and leave Supabase-owned schemas alone. Test them on a fresh database and an upgrade; plan rollout and recovery before destructive changes.
- `app.module.ts` composes features and integrations. If one feature needs another, import its Nest module and call a narrow exported service method; never import its query helpers or write its tables directly. Integrations do not import features, and the graph stays acyclic. Web and distro clients use the Nest-owned OpenAPI contract, not `apps/api` source or ORM types.
- Start flat within each feature, including its tests and fixtures. Split into `dto/` or `persistence/` only when related files become hard to find or review together. Do not pre-create layers or a `shared/` folder. Keep unit tests focused on rules, integration tests on real persistence, and HTTP tests on actual pipes and guards; keep cross-app checks outside the feature.

Update this map in the same change that lands or moves a major folder, changes ownership, or changes the request path. Mark paths implemented only once they exist; keep the tree representative rather than exhaustive and leave endpoint details to OpenAPI.
