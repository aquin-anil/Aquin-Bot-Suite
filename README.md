<div align="center">
  <img src="assets/vexora-mark.svg" width="112" alt="VEXORA logo" />
  <h1>VEXORA</h1>
  <p><strong>Your Discord community. One modular control centre.</strong></p>
  <p>An extensible all-in-one Discord bot for moderation, support, automation, community engagement and AI-assisted workflows.</p>

  <p>
    <a href="https://github.com/aquin-anil/vexora"><img src="https://img.shields.io/github/stars/aquin-anil/vexora?style=for-the-badge&logo=github&color=8b5cf6" alt="GitHub stars" /></a>
    <a href="https://github.com/aquin-anil/vexora/releases"><img src="https://img.shields.io/github/v/release/aquin-anil/vexora?style=for-the-badge&color=6366f1" alt="Latest release" /></a>
    <img src="https://img.shields.io/badge/Node.js-%3E%3D22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22 or newer" />
    <img src="https://img.shields.io/badge/Discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord.js 14" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge" alt="MIT license" /></a>
  </p>

  <p>
    <a href="#-overview">Explore</a> ·
    <a href="#-features">Features</a> ·
    <a href="#-getting-started">Get started</a> ·
    <a href="#-configuration">Configuration</a> ·
    <a href="#-contributing">Contribute</a>
  </p>
</div>

---

## 🧭 Navigation

<details open>
  <summary><strong>Open the README contents</strong></summary>

- [Overview](#-overview)
- [Feature catalogue](#-features)
- [Architecture](#-architecture)
- [Requirements](#-requirements)
- [Getting started](#-getting-started)
- [Configuration](#-configuration)
- [Commands](#-commands)
- [Deployment](#-deployment)
- [Project structure](#-project-structure)
- [Development checks](#-development-checks)
- [Roadmap](#-roadmap)
- [55-feature expansion roadmap](docs/FEATURE-ROADMAP.md)
- [Contributing](#-contributing)
- [Security](#-security)
- [Credits and license](#-credits-and-license)

</details>

## ✨ Overview

**VEXORA** is a modular Discord bot project maintained by **[Aquin Anil](https://github.com/aquin-anil)**. It brings multiple community-management feature areas together in one configurable codebase, with optional integrations for AI providers, databases and external services.

The project continues an existing bot codebase that has been transformed with permission. It preserves inherited functionality while establishing VEXORA's own project identity, centralized branding, documentation and release workflow. The maintainer does not claim sole authorship of inherited or third-party components.

> [!NOTE]
> Feature availability depends on the relevant module, environment variables, Discord permissions/intents and external service configuration. The catalogue below describes feature areas present in the source tree; it is not a guarantee that every integration is enabled by default.

## 🚀 Features

<details open>
  <summary><strong>🛡️ Moderation, safety and server operations</strong></summary>

- Moderation command modules
- Automod and antinuke feature areas
- Server event and activity logging
- Trust and security scoring modules

</details>

<details>
  <summary><strong>🎫 Support and ticket workflows</strong></summary>

- Ticket and support modules
- Ticket AI-related services and configurable first-response workflows
- Ticket inactivity and service-level configuration options

</details>

<details>
  <summary><strong>🤖 AI and external integrations</strong></summary>

- Multi-provider AI routing configuration
- Provider options represented in the environment template, including OpenRouter, Groq, Gemini and Hugging Face
- Optional web-search integration
- Configurable provider order and usage limits

</details>

<details>
  <summary><strong>🌐 Community and engagement</strong></summary>

- Welcome and farewell modules
- Reaction roles
- Economy, profiles and game-related feature areas
- Automation and analytics modules

</details>

<details>
  <summary><strong>🎮 Gaming and productivity</strong></summary>

- Minecraft server status bridge configuration
- Study and focus utility feature areas
- Creator and builder radar / studio bridge configuration

</details>

<details>
  <summary><strong>⌨️ Command experience</strong></summary>

- Slash command modules
- Prefix command modules
- Hybrid command support
- Interactive help centre for discovering available commands

</details>

## 🧩 Architecture

The diagram below shows the high-level flow of the application. Individual modules may use only the services they need.

```mermaid
flowchart TD
    A[Discord Gateway] --> B[VEXORA Client]
    B --> C[Command and Event Loaders]
    C --> D[Slash / Prefix / Hybrid Commands]
    D --> E[Domain Services]
    E --> F[(PostgreSQL)]
    E --> G[Optional Integrations]
    G --> H[AI Providers]
    G --> I[Search / Minecraft Services]
    B --> J[Core Configuration and Branding]
```

## 🧰 Requirements

| Requirement | Supported setup |
|---|---|
| Runtime | Node.js 22 or newer |
| Package manager | npm |
| Discord library | discord.js 14 |
| Database | PostgreSQL for database-backed modules |
| Credentials | Discord bot token and application ID |

Check your runtime:

```bash
node --version
npm --version
```

## ⚡ Getting started

### 1. Clone the repository

```bash
git clone https://github.com/aquin-anil/vexora.git
cd vexora
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create your environment file

Linux / macOS:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 4. Configure your bot

Open `.env` and enter your own Discord application credentials and the settings required by the modules you plan to use. Configure PostgreSQL for database-backed features and add provider keys only for integrations you intend to enable.

### 5. Run VEXORA

```bash
npm run check
npm test
npm start
```

> [!IMPORTANT]
> Never upload your real `.env` file, bot token, database URL, API keys or webhook secrets to GitHub. Keep credentials in your host's secret/environment-variable settings.

## ⚙️ Configuration

The complete variable template is maintained in [`.env.example`](.env.example). The groups below provide a quick guide; use the template as the source of truth for exact variable names.

| Configuration group | Purpose |
|---|---|
| Discord core | Bot token, application ID, owner IDs, prefix and presence |
| PostgreSQL | Database URL and SSL / sync options |
| AI router | Default provider, provider order, token and memory limits |
| AI providers | Optional provider API keys and model names |
| Web search | Optional search provider key |
| Ticket workflows | Inactivity, SLA and AI first-response settings |
| Minecraft bridge | Server host, port and bridge secret |
| Studio bridge | Webhook secret and optional origin |

<details>
  <summary><strong>View configuration safety checklist</strong></summary>

- [ ] Copy `.env.example` to `.env`.
- [ ] Set your own Discord bot token and application/client ID.
- [ ] Set owner ID values for the bot's owner-only features.
- [ ] Configure PostgreSQL if you are using database-backed modules.
- [ ] Add only the API keys for integrations you enable.
- [ ] Replace example secrets with strong, unique values.
- [ ] Confirm `.env` is excluded from version control.

</details>

## ⌨️ Commands

VEXORA includes a broad command collection. Use **`/help`** in your Discord server to explore the interactive help centre and see the commands currently available to your bot.

You can also inspect the implementation in:

- `src/commands` — command modules
- `src/hybrid` — hybrid command modules
- `src/events` — Discord event handlers
- `src/services` — reusable service logic

Command availability can depend on registration, enabled modules, bot permissions and configured Discord intents.

## 🚀 Deployment

VEXORA can be run anywhere that provides a compatible Node.js runtime and the required environment configuration.

1. Provision Node.js 22 or newer.
2. Create and configure your environment variables in the hosting provider's secret manager.
3. Provision PostgreSQL if the modules you enable require persistent storage.
4. Install dependencies with `npm install` (or `npm ci` when a compatible lockfile is present).
5. Run `npm run check` and `npm test`.
6. Set the startup command to `npm start`.
7. Review runtime logs and confirm the bot connects successfully.

No hosted service or production deployment is included with this repository.

## 📁 Project structure

The source tree is organized around the bot's entry point, commands, events, shared core modules and services. Explore the repository to see the current implementation:

| Location | Purpose |
|---|---|
| `index.js` | Root startup entry point |
| `src/client.js` | Discord client setup |
| `src/commands` | Command modules |
| `src/hybrid` | Hybrid command modules |
| `src/events` | Event handlers |
| `src/services` | Reusable services |
| `src/core` | Shared configuration and branding |
| `scripts` | Project checks |
| `tests` | Test suite |
| `assets` | Runtime and visual assets |

## 🧪 Development checks

Run the repository's available checks before submitting changes:

```bash
npm run check
npm test
```

| Script | What it runs |
|---|---|
| `npm start` | Starts VEXORA through the root entry point |
| `npm run check` | Runs the project's syntax / consistency check |
| `npm test` | Runs the repository test suite |

## 🗺️ Roadmap

VEXORA's proposed expansion is documented in the **[55-feature expansion roadmap](docs/FEATURE-ROADMAP.md)**. It covers AI-powered assistance, advanced server management, community systems, dashboard and automation ideas, Minecraft integration, developer infrastructure and premium Discord interactions.

> [!IMPORTANT]
> These are planned proposals, not implemented-feature claims. Work will be delivered in phases after source-code audits, with permission checks, guild isolation and regression tests.

Have an idea? [Open a feature request](https://github.com/aquin-anil/vexora/issues/new/choose) or start a discussion through the repository.

## 🤝 Contributing

Contributions, bug reports and documentation improvements are welcome.

1. Read [`CONTRIBUTING.md`](CONTRIBUTING.md).
2. Check existing issues before starting substantial work.
3. Create a focused branch for your change.
4. Run the available checks and tests.
5. Open a pull request with a clear description and relevant context.

## 🔐 Security

Please follow [`SECURITY.md`](SECURITY.md) to report vulnerabilities responsibly. Do not post credentials, private server information or exploit details in public issues.

## 📜 Credits and license

VEXORA is maintained by **[Aquin Anil](https://github.com/aquin-anil)**.

The repository contains an MIT license file. That license applies only as stated in its text; inherited code and bundled third-party components may have separate terms. Review [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) and the relevant dependency licenses before redistribution. Permission to rebrand does not by itself establish ownership of every inherited contribution.

---

<div align="center">
  <p><strong>VEXORA</strong> · A modular toolkit for Discord communities</p>
  <p><a href="https://github.com/aquin-anil/vexora">Repository</a> · <a href="https://github.com/aquin-anil/vexora/releases">Releases</a> · <a href="https://github.com/aquin-anil">Maintainer</a></p>
  <sub>Built and maintained by Aquin Anil</sub>
</div>
