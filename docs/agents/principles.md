# Engineering principles

How to make decisions in this codebase. For ready-made solutions, see [Patterns](patterns.md).

## Choose the simplest correct home

1. Confirm the behavior, the call path and the rule before editing. If it already exists, reuse it.
2. Extend the code that owns the rule. Prefer what the framework, browser or database already does.
3. If nothing fits, write a small implementation where the rule belongs.

Judge simplicity across the whole system. Fewer files are not simpler if they make permissions easier to bypass. Never trade away validation, privacy, permissions, accessibility, protection from data loss, safe migrations or public compatibility.

## One owner for each rule

- **Organize by feature.** A controller handles HTTP, a service owns the rules, and the database protects lasting integrity. Do not write to another feature's tables.
- **Pass the actor explicitly.** A method that depends on who is acting receives that person as an argument, not from hidden request state.
- **Closed by default.** Every route requires sign-in unless it is clearly marked public.
- **Valid is not allowed.** Check the shape of input at the edge, permissions and business rules in the service, and concurrent changes in the database.
- **Keep the public contract separate from the database.** Choose response fields one by one, so a new column never becomes public by accident.
- **Treat old distro versions as real users.** People update desktop apps slowly. Do not break a published API version.
- **Publishing is a deliberate step.** An upload never becomes public by itself.

## Coding conventions

- Use strict TypeScript. Use `unknown` and check it for outside data. Avoid `any`, unchecked casts and `!` used only to silence the compiler.
- Give different situations different types. *Unknown* compatibility is not the same as *failed*.
- Prefer small named functions and visible dependencies. Avoid base classes for sharing dependencies, interfaces with one implementation, and generic repositories.
- Read configuration once at startup, validate it, and stop if it is wrong. Keep secrets and addresses in the environment, and keep policy values such as limits in one place in the code.
- Never log tokens, signed links, personal data or full configuration.
- Never render text written by users as raw HTML.
- Build pages that work with a keyboard and screen readers, with clear loading, empty and error states.

## Keep documentation honest

Write a convention down only if it prevents a real mistake. Prefer a lint rule or test over a sentence. If a tool enforces it, the document only needs to say why.
