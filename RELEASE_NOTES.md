# Vexora 2.0.2 — GitHub source release

This source release aligns package metadata with version 2.0.2, requires Node.js 22 or newer, and includes a root `index.js` entry point for hosting panels. Runtime assets are included. Installed dependencies, private `.env` files, logs and Git metadata are not included.

## Install

1. Install Node.js 22 LTS or newer.
2. Extract the archive or clone the repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and fill in your own credentials.
5. Run `npm start`.

The archive is a source distribution; it does not include `node_modules`. Feature availability and external integrations depend on their required configuration.

**Validation note:** A successful archive build does not prove a live Discord deployment. Test the bot in a private test server before production use.
