# 0014: Validate data with Zod

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

The API must check everything it receives, describe itself in OpenAPI, and give TypeScript a matching type. With NestJS's traditional approach, these are separate decorators that can drift apart.

## Decision

Describe incoming data, responses and configuration with Zod schemas. Derive the TypeScript types and the OpenAPI description from the same schema.

## Alternatives

- **class-validator.** More NestJS examples and familiar from other projects, but the rule, the type and the documentation are declared separately.

## Consequences

- NestJS 12 accepts Zod schemas directly, so no adapter package is needed.
- The website's forms can use Zod too. The API still checks everything again.
- Many NestJS tutorials show class-validator and need translating.
- Generated response descriptions forbid unknown fields by default. Remove that before publishing the contract, or older distros could reject a new field.
