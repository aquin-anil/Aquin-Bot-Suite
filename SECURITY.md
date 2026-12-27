# Security Policy

## Reporting a vulnerability

Do not report exploitable vulnerabilities in public issues. Contact the maintainer through the contact method listed on the maintainer's GitHub profile and include a concise description, affected versions, impact and reproduction information. Avoid including live credentials or personal data.

## Secrets

- Store credentials in environment variables or your hosting provider's secret manager.
- Never commit `.env` files, bot tokens, API keys or database URLs.
- Rotate credentials immediately if exposed.
- Grant the bot only the Discord permissions and intents it needs.
