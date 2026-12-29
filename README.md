<div align="center">
  <img src="assets/vexora-mark.svg" width="112" alt="Vexora logo" />
  <h1>VEXORA</h1>
  <p><strong>One bot. A complete community toolkit.</strong></p>
  <p>Modular all-in-one Discord bot for moderation, automation, support, community tools and AI-assisted workflows.</p>
  <p>
    <a href="https://github.com/aquin-anil">GitHub</a> ·
    <a href="https://v0-aquin.vercel.app">Maintainer portfolio</a>
  </p>
  <img src="https://img.shields.io/badge/version-2.0.2-5865F2?style=for-the-badge" alt="Version 2.0.0" />
  <img src="https://img.shields.io/badge/Discord.js-14-5865F2?style=for-the-badge&logo=discord" alt="Discord.js 14" />
  <img src="https://img.shields.io/badge/license-MIT-2ea44f?style=for-the-badge" alt="MIT License" />
</div>

---

## About

**Vexora** is an extensible Discord bot project maintained by **Aquin Anil**. This release continues an existing bot codebase that has been transformed with permission. The project preserves inherited functionality while establishing a new name, centralized branding, documentation and release workflow. The maintainer does not claim sole authorship of inherited or third-party components.

## Feature areas

The source tree includes modules for the following feature areas (availability and configuration depend on the individual module):

- Moderation, automod, antinuke and logging
- Tickets and support workflows, including ticket AI services
- Slash, prefix and hybrid command systems
- Welcome, farewell, reaction roles and community utilities
- Economy, profiles, games and engagement features
- Automation, backups, analytics and trust scoring
- Multi-provider AI routing and optional external integrations
- Minecraft server status bridge and study/focus utilities

See `src/commands`, `src/hybrid`, `src/services` and `src/events` for the implementation.

## Requirements

- Node.js 22 LTS or newer
- A Discord application/bot token
- PostgreSQL database (for modules that use persistent storage)

## Technology

- Node.js (CommonJS)
- Discord.js 14
- PostgreSQL via `pg` and Sequelize
- Optional external AI and search providers configured through environment variables

## Architecture overview

```mermaid
flowchart TD
  Discord[Discord Gateway] --> Client[src/client.js]
  Client --> Loader[Command and Event Loaders]
  Loader --> Commands[Prefix / Slash / Hybrid Commands]
  Commands --> Services[Domain Services]
  Services --> Repositories[Database Repository]
  Repositories --> DB[(PostgreSQL)]
  Services --> Integrations[Optional External Integrations]
  Integrations --> Providers[AI / Search / Minecraft APIs]
  Client --> Core[Branding / Config / Health / Errors]
```

## Requirements

- Node.js 22 LTS or newer (required by `package.json`)
- npm
- A Discord application and bot token
- PostgreSQL if using database-backed features

## Installation

```bash
git clone <your-Vexora-repository-url>
cd vexora
npm install
cp .env.example .env
# Edit .env with your credentials before starting
npm start
```

Edit `.env` with your own credentials. Never commit the `.env` file. Configure only the integrations you intend to use.

```bash
npm run check
npm test
npm start
```

## Environment configuration

`.env.example` documents the supported configuration keys. At minimum, set `BOT_TOKEN`, `CLIENT_ID` and `OWNER_ID`/`OWNER_IDS`. Set `DATABASE_URL` for database-backed features and provider keys only for integrations you enable. Keep all secrets private and rotate any credential that has ever been exposed.

## Commands

Vexora contains a large command collection. Use `/help` in Discord for the live command list, or inspect `src/commands` and `src/hybrid` for command implementations. Exact command availability depends on Discord application command registration and the permissions/intents configured for your bot.

## Deployment

1. Provision a supported Node.js runtime and PostgreSQL database (if required).
2. Configure the environment variables in your hosting provider's secret manager.
3. Install dependencies with `npm ci` when a lockfile is available, otherwise `npm install`.
4. Run `npm run check` and `npm test`.
5. Start with `npm start` and monitor logs and Discord gateway status.
6. Enable only the Discord intents and permissions required by the features you use.

No hosting provider or production deployment is included with this source archive.

## Screenshots

Screenshots have not yet been supplied for this repository. Add verified screenshots to `docs/screenshots/` before linking them here.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Security

Please report vulnerabilities privately as described in [SECURITY.md](SECURITY.md). Do not publish tokens, database URLs or exploit details in public issues.

## License and notices

The repository includes an MIT license file. That file applies only as stated in its text; inherited code and bundled third-party dependencies may carry separate terms. Review `THIRD-PARTY-NOTICES.md` and each dependency's license before redistribution. Permission to rebrand does not by itself establish ownership of every inherited contribution.

---

**Vexora** · Created and maintained by [Aquin Anil](https://github.com/aquin-anil) · [Portfolio](https://v0-aquin.vercel.app)
