# Louvor JA Community

The shared home for custom song collections used by Adventist church media teams.

Churches create their own songs and collections for Louvor JA apps, and share them mostly in WhatsApp groups, where they are hard to find again. Community gives them a permanent, searchable place, and one public API that every Louvor JA app can read.

> **Status: early development.** You can run the project on your computer, but it has no features yet. The first release is being designed.

## What it will do

- **Share collections:** publish, find and download custom collections, with credit to their authors.
- **Connect the apps:** publish once, and let every Louvor JA distro read the same catalog. Piano is the first planned integration.
- **Support the community:** later, public questions and answers, and a directory of projects looking for contributors.

## Learn more

| You want to | Read |
| --- | --- |
| Understand the project | [Product](docs/product.md) |
| See what launches first | [First release](docs/first-release.md) |
| Know the technology | [Tech stack](docs/tech-stack.md) |
| See what is decided and still open | [Decisions](docs/adr/README.md) |
| Browse everything | [Documentation](docs/README.md) |

## Contributing

The project is looking for volunteers. The most useful help now is with the [open decisions](docs/adr/README.md#open-decisions), especially experience with church projection, Louvor JA apps, moderation or music copyright.

### Run it on your computer

You need Git and [pnpm](https://pnpm.io/installation) 12. pnpm downloads the right versions of itself and Node.js. The API and the database also need [Docker](https://docs.docker.com/get-started/get-docker/). Only Linux has been tested, so please report problems on Windows or macOS.

```bash
pnpm install
pnpm check
```

| To work on | Run | Then open |
| --- | --- | --- |
| The website | `pnpm --filter @lja-community/web dev` | `http://localhost:3000` |
| The API | `pnpm db:start`, then `pnpm --filter @lja-community/api dev` | `http://localhost:3001/health/ready` |
| Both | `pnpm db:start`, then `pnpm dev` | Both addresses |

Tests that need the database run with `pnpm test:db`. Next, read [how changes are made](docs/agents/workflow.md) and, for the database, [its commands](docs/agents/database.md#commands).

### Keeping your email private

Git commits and the database's change plan publish your name and email. To keep your address private, use [the one GitHub gives you](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) before your first commit:

```bash
git config user.email "<your GitHub noreply address>"
```

### Use an AI agent

Follow [Agent tooling](docs/agents/tooling.md) to connect the project's shared skills. Agents should start with [AGENTS.md](AGENTS.md).

## License

The code is available under the [MIT License](LICENSE). The license does not cover songs, images or recordings shared through Community, which belong to their owners.

Louvor JA Community is an independent project, not the official Louvor JA site.
