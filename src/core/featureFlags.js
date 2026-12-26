/**
 * Independent Per-Guild Feature Flag Registry
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const DEFAULT_MODULES = Object.freeze({
    members: true,
    roles: true,
    channels: true,
    automation: true,
    community: true,
    economy: true,
    leveling: true,
    tickets: true,
    moderation: true,
    protection: true,
    logging: true,
    voice: true,
    music: false,
    games: true,
    ai: false, // Optional: bot stays 100% functional when AI is disabled
    notifications: true,
    backups: true,
    analytics: true,
    minecraft: true,
    focus: true,
});

class FeatureFlagRegistry {
    constructor() {
        this.overrides = new Map(); // guildId -> { [module]: boolean }
    }

    isEnabled(guildId, moduleName) {
        const key = String(moduleName || '').toLowerCase();
        if (!(key in DEFAULT_MODULES)) return false;
        const guildMap = this.overrides.get(String(guildId));
        if (guildMap && Object.prototype.hasOwnProperty.call(guildMap, key)) {
            return Boolean(guildMap[key]);
        }
        return DEFAULT_MODULES[key];
    }

    setEnabled(guildId, moduleName, enabled) {
        const key = String(moduleName || '').toLowerCase();
        if (!(key in DEFAULT_MODULES)) return null;
        const gId = String(guildId);
        const current = this.overrides.get(gId) || {};
        current[key] = Boolean(enabled);
        this.overrides.set(gId, current);
        return { guildId: gId, module: key, enabled: current[key] };
    }

    getAll(guildId) {
        const guildMap = this.overrides.get(String(guildId)) || {};
        return { ...DEFAULT_MODULES, ...guildMap };
    }
}

const featureFlags = new FeatureFlagRegistry();

module.exports = { DEFAULT_MODULES, FeatureFlagRegistry, featureFlags };
