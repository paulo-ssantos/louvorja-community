# Architecture direction

Status: working direction from the product discussion, not an implemented deployment or final stack decision. Review implementation choices with Ultron.

## Deployment and boundaries

- Turborepo monorepo: separate web and API apps, with shared packages only where they have a real consumer. Candidate packages are API contracts and SLJA validation. Do not expose server-only code or credentials to the web app.
- Web app on Vercel. React versus Vue is open; evaluate team familiarity, maintenance, and support for public, indexable catalog and Q&A pages.
- A VPS runs the self-hosted Supabase services and a private NestJS service. Kong is the public ingress for the API origin. Route authentication to Supabase Auth using its standard public path; configure a separate application API route to proxy to NestJS on the private network. Do not publish Nest's port directly.
- The browser can use Supabase Auth through Kong for login and session refresh. All application reads and writes use the NestJS API through Kong. Do not expose the Supabase data API, administrative services, or origin storage endpoints to the browser by default.
- Supabase owns identity and sessions. NestJS validates Supabase-issued access tokens where required and owns application authorization, publishing, and moderation rules. Public catalog reads do not require a token; write permissions are explicit and enforced server-side.

## Open for technical design

- Frontend framework, API versioning and contract publication, exact Kong routes, token validation and browser session handling, and CORS for the Vercel web origin.
- Database and storage access from Nest, artifact delivery strategy, upload limits and validation, and migrations. Any later exception for direct signed transfers must be an explicit decision, not an accidental second data API.
- Which Supabase services are necessary on the VPS, and how to run, monitor, back up, and test restoration of the database and artifacts.

## Legacy lesson

The old Community's browser upload and database insert were separate operations; the insert supplied `song_count` even though it was absent from the committed migration. Reuse the UX and product learning, not that write path. The new backend owns publication and must not expose incomplete records or leave failed uploads unmanaged.
