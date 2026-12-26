# ⚡ AQUIN BOT SUITE

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=venom&height=260&text=AQUIN%20BOT%20SUITE&fontSize=55&fontColor=FFFFFF&color=0:090B1A,50:352078,100:087EAD&stroke=8B5CF6&strokeWidth=2&animation=fadeIn&desc=THE%20ULTIMATE%20DISCORD%20AUTOMATION%20ECOSYSTEM&descSize=15&descAlignY=72" width="100%" />

### 🚀 One Suite. Unlimited Possibilities.

**Enterprise-grade Discord automation, AI intelligence, community management and gaming integrations — unified into one powerful ecosystem.**

<br/>

[![Version](https://img.shields.io/badge/VERSION-2.0.0-8B5CF6?style=for-the-badge&logo=semver&logoColor=white)](https://github.com/aquin-anil/Aquin-Bot-Suite)
[![License](https://img.shields.io/badge/LICENSE-MIT-06B6D4?style=for-the-badge)](LICENSE)
[![Maintainer](https://img.shields.io/badge/MAINTAINER-AQUIN%20ANIL-6366F1?style=for-the-badge)](https://github.com/aquin-anil)
[![Discord.js](https://img.shields.io/badge/DISCORD.JS-POWERED-5865F2?style=for-the-badge&logo=discord)](https://discord.js.org/)

[🌐 Portfolio](https://v0-aquin.vercel.app) · [💻 GitHub](https://github.com/aquin-anil) · [📦 Repository](https://github.com/aquin-anil/Aquin-Bot-Suite)

</div>

---

## ◈ THE ECOSYSTEM

Aquin Bot Suite transforms a traditional Discord bot into a complete community operating system.

It combines intelligent automation, AI-powered support, security monitoring, RPG progression, Minecraft connectivity and productivity tools into one modular architecture.

<div align="center">

| 🧠 AI INTELLIGENCE | 🛡️ SECURITY |
|:---:|:---:|
| Multi-provider AI routing | Trust scoring & scam detection |
| Enterprise ticket assistant | Moderation & quarantine |

| 🎮 COMMUNITY | ⚡ PRODUCTIVITY |
|:---:|:---:|
| RPG economy & Battle Pass | Pomodoro focus system |
| Minecraft SMP integration | Student formula cards |

</div>

## ✨ FEATURE SHOWCASE

### 🧠 01 — AI Intelligence Engine

- Multi-provider AI routing.
- OpenRouter, Groq, Gemini and Hugging Face.
- Automatic provider fallback.
- Per-channel AI personalities.
- Conversation memory limits.
- Guild-level daily token limits.

### 🎫 02 — Enterprise Ticket AI

- Intelligent ticket knowledge base.
- Automatic FAQ deflection.
- `/learn` knowledge training.
- Review-first approval workflow.
- Smart escalation briefing cards.
- Priority and SLA timers.
- Human-response detection.
- Automatic ticket summarization.
- Customer satisfaction ratings.

### 🛡️ 03 — Security & Trust Intelligence

- Soft Trust Score system.
- Scam and suspicious redirect triage.
- Approve, Ban and Quarantine actions.
- User case timeline exports.
- JSON and Markdown reports.
- Configuration backup dry-run diffs.

### 🎮 04 — Living Community & RPG

- Daily rewards and streaks.
- XP and level progression.
- Battle Pass tiers.
- Village Pet progression.
- Timezone-aware birthdays.
- J2C voice presets.

### ⛏️ 05 — Minecraft SMP Bridge

Connect your Discord community with your Minecraft server.

- Live PaperMC and Velocity status.
- Online player count.
- Server version detection.
- MOTD information.
- Discord-integrated community experience.

### 📚 06 — Student Focus Mode

- Pomodoro study sessions.
- Quick Mathematics formulas.
- Physics formula cards.
- Computer Science cheatsheets.
- Dedicated productivity experience.

---

## 📊 PROJECT CAPABILITIES

<div align="center">

| COMPONENT | CAPABILITY |
|:---|:---:|
| Slash Commands | 150+ |
| Prefix Commands | 200+ |
| Hybrid Commands | 130+ |
| AI Providers | 4 |
| Languages | 3 |
| Database | PostgreSQL |
| UI System | Discord Components V2 |
| Architecture | Modular Services |

<sub>Command counts are project-reported figures, not independently benchmarked.</sub>

</div>

## ⚡ FLAGSHIP COMMAND CENTER

| Command | Function |
|:---|:---|
| `/about` | Project information and ownership |
| `/setup-wizard` | Interactive configuration wizard |
| `/learn` | Train the ticket knowledge base |
| `/health` | System diagnostics and telemetry |
| `/trust` | Member trust analysis |
| `/economy` | RPG and economy dashboard |
| `/minecraft` | Minecraft server monitoring |
| `/focus` | Student productivity tools |

**Compatibility:** Slash and prefix command synchronization, with hybrid command support.

## 🏗️ ARCHITECTURE

```mermaid
flowchart TD
    A["Discord Gateway"] --> B["Aquin Bot Suite Core"]
    B --> C["Command Loader"]
    B --> D["Core Services"]
    B --> E["UI Components V2"]

    C --> F["Slash Commands"]
    C --> G["Prefix Commands"]

    D --> H["AI Router"]
    D --> I["Ticket AI"]
    D --> J["Trust Engine"]
    D --> K["Community Engine"]
    D --> L["Minecraft Bridge"]
    D --> M["Focus System"]

    H --> N["OpenRouter / Groq"]
    H --> O["Gemini / Hugging Face"]

    D --> P["Database Repository"]
    P --> Q["PostgreSQL"]
```

## 🧰 TECHNOLOGY STACK

<div align="center">

<img src="https://skillicons.dev/icons?i=nodejs,javascript,postgres,discordjs,git,github,vscode&theme=dark" />

<br/><br/>

![AI](https://img.shields.io/badge/AI-Multi--Provider-8B5CF6?style=flat-square)
![Architecture](https://img.shields.io/badge/Architecture-Modular-06B6D4?style=flat-square)
![Security](https://img.shields.io/badge/Security-Environment--Based-10B981?style=flat-square)
![Localization](https://img.shields.io/badge/i18n-EN%20%7C%20ML%20%7C%20HI-F59E0B?style=flat-square)

</div>

## 🔐 SECURITY-FIRST ENGINEERING

Version 2.0.0 introduces a stronger security-oriented configuration architecture.

- No hardcoded credentials in `src/config.js`.
- Environment-variable-based secrets.
- Zero-dependency `.env` loader.
- Secret-redacting error logger.
- Centralized health monitoring.
- Database repository abstraction.
- Background task execution.
- Configuration backup dry-run support.

**Important:** Never commit your `.env` file or expose your Discord bot token.

## 🌍 MULTILINGUAL SUPPORT

| Language | Code | Status |
|:---|:---:|:---:|
| English | `en` | Available |
| Malayalam | `ml` | Available |
| Hindi | `hi` | Available |

## 🚀 QUICK START

### 1. Clone the repository

```bash
git clone https://github.com/aquin-anil/Aquin-Bot-Suite.git
cd Aquin-Bot-Suite
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Configure your credentials:

```env
BOT_TOKEN=
CLIENT_ID=
OWNER_ID=
DATABASE_URL=

OPENROUTER_API_KEY=
GROQ_API_KEY=
GEMINI_API_KEY=
HUGGINGFACE_API_KEY=
```

At least one AI provider key is required for AI features.

### 4. Verify the installation

```bash
npm run check
```

### 5. Start the bot

```bash
npm start
```

## 📁 CORE ARCHITECTURE

```text
src/
├── core/
│   ├── branding.js
│   ├── errors.js
│   └── health.js
│
├── services/
│   ├── aiRouter.js
│   ├── ticketAiService.js
│   ├── trustScoreService.js
│   ├── communityService.js
│   └── suiteIntegrations.js
│
├── repositories/
│   └── databaseRepository.js
│
├── workers/
│   └── taskRunner.js
│
├── ui/
│   └── componentsV2.js
│
├── i18n/
│   ├── en/
│   ├── ml/
│   └── hi/
│
└── lib/
    └── commandLoader.js
```

## 🔄 VERSION 2.0.0 — WHAT'S NEW?

| Area | Upgrade |
|:---|:---|
| Security | Environment-only credential configuration |
| Core | New modular core architecture |
| Database | Unified repository layer |
| UI | Discord Components V2 builder kit |
| Workers | Off-event-loop task runner |
| Commands | Improved slash/prefix sync reporting |
| Ticket AI | Knowledge base and automated support |
| AI | Four-provider fallback routing |
| Trust | Security scoring and scam triage |
| Community | RPG economy and progression |
| Integrations | Minecraft bridge and study tools |
| i18n | English, Malayalam and Hindi |

## 🗺️ PROJECT ROADMAP

- [x] Modular core architecture
- [x] Multi-provider AI routing
- [x] Enterprise Ticket AI
- [x] Trust and security scoring
- [x] Community RPG system
- [x] Minecraft SMP integration
- [x] Student Focus Mode
- [x] Multilingual foundation
- [ ] Expanded analytics dashboard
- [ ] Advanced AI knowledge management
- [ ] Extended community integrations

## 👨‍💻 PROJECT OWNERSHIP

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:8B5CF6,100:06B6D4" width="80%"/>

### AQUIN ANIL

**Project Manager · Developer · Maintainer**

Building technology, automation and open-source tools.

[![GitHub](https://img.shields.io/badge/GitHub-aquin--anil-181717?style=for-the-badge&logo=github)](https://github.com/aquin-anil)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-8B5CF6?style=for-the-badge&logo=vercel)](https://v0-aquin.vercel.app)

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:06B6D4,100:8B5CF6" width="80%"/>

</div>

## 📜 LICENSE

This project is distributed under the **MIT License**.

See [`LICENSE`](LICENSE) for the complete license text.

---

<div align="center">

### ⚡ BUILT TO POWER COMMUNITIES.

**Aquin Bot Suite v2.0.0**

*One ecosystem. Multiple possibilities. Unlimited automation.*

<br/>

[![GitHub Stars](https://img.shields.io/github/stars/aquin-anil/Aquin-Bot-Suite?style=social)](https://github.com/aquin-anil/Aquin-Bot-Suite)
[![GitHub Forks](https://img.shields.io/github/forks/aquin-anil/Aquin-Bot-Suite?style=social)](https://github.com/aquin-anil/Aquin-Bot-Suite)
[![GitHub Issues](https://img.shields.io/github/issues/aquin-anil/Aquin-Bot-Suite?style=social)](https://github.com/aquin-anil/Aquin-Bot-Suite)

<sub>© 2026 Aquin Anil. All rights reserved under the applicable MIT License terms.</sub>

</div>
