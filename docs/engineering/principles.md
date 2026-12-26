# Louvor JA Community engineering principles

These are proposed conventions for implementation, not claims about existing code. See [Architecture](architecture.md) for system boundaries and [Patterns](patterns.md) for defaults and exceptions.

## Choose the simplest correct home

1. Confirm the behavior, the call path, and the invariant before editing. If the behavior already exists, reuse it or change nothing.
2. Extend the code or data model that owns the invariant. Prefer built-in framework, browser, runtime, and database behavior over introducing another mechanism.
3. Write a small implementation at the owning boundary if no existing mechanism fits. Refactor coherently if the current structure would otherwise duplicate the rule or hide ownership.

Judge simplicity across the whole system, including operation and maintenance. Fewer files are not an improvement if they make authorization easier to bypass or split an integrity rule across callers. Do not trade away validation, privacy, authorization, accessibility, data-loss protection, concurrency handling, safe migrations, or public compatibility. Write down the behavior and get review before changing external contracts, trust boundaries, destructive data behavior, or other decisions that are hard to reverse.

## One owner for each rule

- Organize code by feature. A thin controller deals in HTTP, a feature service owns use cases and application policy, and the database enforces durable data integrity. Add a feature-local query or persistence helper when it makes queries or transactions easier to review, not for symmetry. Keep cross-feature calls on narrow public methods and do not write another feature's data directly.
- Auth identifies the actor; the catalog decides whether that actor can edit or publish. Pass the verified actor and target explicitly where permission or audit depends on them. Do not hide them in ambient state or accept role claims from client input. Explicitly mark anonymous routes; make everything else fail closed.
- Separate transport validation from rules requiring state. Parse and constrain outside inputs at their boundary, check business rules in the owning use case, and use constraints or conditional updates to hold invariants under concurrency. A valid DTO is not an authorized action, and an early check is not a transactional guarantee.
- Keep public contracts independent of persistence. Map explicit response fields; a new database column must not become public by accident. Treat old distro clients as real consumers: make compatible changes within a version and plan a transition before breaking it.
- Publication is an explicit state change, not an upload result. Expose only the current published revision and only eligible artifacts. Preserve credits, permission evidence, the identity of the tested artifact, and the exact distro version. Keep unknown compatibility distinct from tested support or tested failure.

## Coding conventions

- Use strict TypeScript. Prefer inference for clear local values, named types at public boundaries, and `unknown` plus runtime narrowing for untrusted data. Avoid `any`, unchecked assertions, and non-null assertions that only silence the compiler. Use an explicit discriminated union when cases have different meanings, such as tested versus unknown compatibility.
- Use kebab-case for feature directories and feature files, with recognizable Nest suffixes such as `.module.ts` and `.service.ts`. Follow the web framework's route and component naming conventions. Use `camelCase` for variables, methods, and JSON fields; `PascalCase` for named types and components. Match product vocabulary in names. Keep tests and fixtures near their feature unless they span applications.
- Prefer clear inputs, small named functions, concrete dependencies injected where used, and explicit side effects. Use a pure helper for decisions that do not need I/O. Do not add base classes for dependency access, interfaces that only mirror one implementation, generic repositories, or registries for closed sets of cases. Extract shared code when the rule and reason to change are genuinely shared.
- Read environment inputs at startup through one typed, validated config boundary. Keep credentials, origins, and real deployment differences in environment config. Keep fixed policy and tuning defaults in code, and derive values when possible. Do not offer one setting that only overrides or clamps another. Do not log config dumps, tokens, signed links, or personal data.
- Keep the public catalog useful without sign-in, including keyboard use, semantic HTML, meaningful page titles and links, and accessible loading, empty, and error states. Never render untrusted catalog text as raw HTML.
- Make routine checks mechanical: format, lint, type-check, test behavior, and build affected apps. Add targeted checks for import boundaries or compatibility when they protect a real failure mode, not just to enforce folder symmetry.

## Lessons applied from the reference review

The useful lessons from a larger NestJS system are visible ownership of data and permissions, thin transport handlers, intentional contracts, and tests at the layer that can prove each claim. Adopt those distinctions without inheriting mandatory layering, base classes, specialized tooling, or design conventions tied to that system's scale. A documented convention is worth keeping only if it prevents a real mistake or makes ownership easier to see here.
