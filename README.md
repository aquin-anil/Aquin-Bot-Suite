# Aquin Bot Suite v2.0.0

> **Flagship All-In-One Discord Bot Suite** — Enterprise Ticket AI, Multi-Provider AI Routing, Security & Trust Scoring, Living Community & RPG Economy, Minecraft SMP Bridge, Creator Radar, and Student Focus Mode.
>
> **Project Maintainer:** Aquin Anil · [Portfolio](https://v0-aquin.vercel.app)

---

## Ownership & Attribution

- **Project Manager & Maintainer:** Aquin Anil
- **Portfolio:** https://v0-aquin.vercel.app
- **License:** MIT (see `LICENSE`)
- **Upstream Attribution:** See `THIRD-PARTY-NOTICES`. Original upstream copyright and license notices are retained where applicable.

All user-facing bot branding is centralized in `src/core/branding.js`. The active project name is Aquin Bot Suite and the project is managed by Aquin Anil.

---

## What Changed in v2.0.0

| Area | Improvement |
| --- | --- |
| **Security** | Removed **all hardcoded credentials** from `src/config.js`; moved strictly to environment variables with a zero-dependency `.env` loader and secret-redacting logger (`src/core/errors.js`). |
| **Core Architecture** | Added `src/core/` (`branding.js`, `errors.js`, `health.js`), unified DB repository (`src/repositories/databaseRepository.js`), Components V2 builder kit (`src/ui/componentsV2.js`), off-event-loop `TaskRunner` (`src/workers/taskRunner.js`), and multi-language i18n (`src/i18n/` — `en`, `ml`, `hi`). |
| **Command Sync** | Fixed reload path bug in `src/lib/commandLoader.js` (`commands/slash` & `commands/prefix`) and added live slash/prefix sync parity reporting. |
| **Enterprise Ticket AI** | Added `src/services/ticketAiService.js` — Knowledge base, auto-deflection, `/learn` (`/train-faq`) with review-first mode, smart escalation briefing cards, priority/SLA timers, working hours, auto-mute AI when human staff reply, auto-close intent detection, TL;DR summarizer, and 1–5 star ratings. |
| **Multi-Provider AI** | Added `src/services/aiRouter.js` — Fallback routing across **OpenRouter**, **Groq**, **Google AI Studio (Gemini)**, and **Hugging Face** with per-channel personas, memory caps, and daily guild token caps. |
| **Trust & Security** | Added `src/services/trustScoreService.js` — Soft Trust Score, scam/redirect-chain triage with Approve/Ban/Quarantine actions, exportable JSON/Markdown user case timelines, and config backup dry-run diffs. |
| **Community & RPG** | Added `src/services/communityService.js` — Daily/streak economy, XP/leveling, Battle Pass tiers, Village Pet leveling, timezone birthdays, and J2C Voice Presets. |
| **Gaming & Study** | Added `src/services/suiteIntegrations.js` — Live Minecraft SMP status bridge, Components V2 Studio template export bridged to `https://v0-aquin.vercel.app`, Pomodoro focus timers, and formula cheatsheets. |

---

## New Flagship Hybrid Commands (Slash + Prefix Synced)

| Command | Aliases | Description |
| --- | --- | --- |
| `/about` | `credits`, `owner` | Displays owner **Aquin Anil**, portfolio link, version, and license notice. |
| `/setup-wizard` | `wizard`, `setup` | Interactive Components V2 setup wizard with language selector (`en`/`ml`/`hi`) and AutoMod sandbox dry-run tester. |
| `/learn` | `train-faq`, `kb-add` | Teaches Ticket AI a new FAQ/solution (supports review-first approval queue). |
| `/health` | `telemetry`, `diag` | Live gateway, shard, memory, PostgreSQL, worker queue, and command sync report. |
| `/trust` | `trustscore`, `risk` | Computes soft Trust Score & recommended verification ladder for any member. |
| `/economy` | `eco`, `daily`, `village` | Daily streaks, RPG profile, Battle Pass tier, and Village Pet feeding. |
| `/minecraft` | `mc`, `smp` | Live PaperMC/Velocity SMP status, player count, version, and MOTD. |
| `/focus` | `pomodoro`, `cheatsheet` | Pomodoro study timer and quick Math/Physics/CS formula cards. |

All 150+ existing slash commands, 200+ prefix commands, and 130+ hybrid commands from the base suite remain preserved and intact.

---

## Setup & Deployment

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Fill in `BOT_TOKEN`, `CLIENT_ID`, `OWNER_ID`, `DATABASE_URL`, and at least one AI provider key (`OPENROUTER_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY`, or `HUGGINGFACE_API_KEY`).
3. **Verify core modules:**
   ```bash
   npm run check
   ```
4. **Start the bot:**
   ```bash
   npm start
   ```

### Security Note
If you previously deployed the upstream repository with hardcoded credentials inside `src/config.js`, **rotate your Discord bot token, PostgreSQL password, Groq key, and SerpAPI key immediately**.

---

`Aquin Bot Suite · Maintained by Aquin Anil · https://v0-aquin.vercel.app`
