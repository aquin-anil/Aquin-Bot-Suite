/**
 * Primary Guild Scoping & Safe Server ID Migration
 * Ensures all guild data can be scoped to a configured PRIMARY_GUILD_ID
 * and supports safe migration when changing the configured server ID.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SuiteError } = require('./errors');

function getPrimaryGuildId() {
    return (process.env.PRIMARY_GUILD_ID || '').trim() || null;
}

function isGuildAllowed(guildId) {
    const primary = getPrimaryGuildId();
    if (!primary) return true; // Multi-guild mode when PRIMARY_GUILD_ID is unset
    return String(guildId) === primary;
}

function assertGuildAllowed(guildId) {
    if (!isGuildAllowed(guildId)) {
        throw new SuiteError('This bot instance is scoped exclusively to its configured primary server.', {
            code: 'GUILD_SCOPE_DENIED',
            statusCode: 403,
        });
    }
    return true;
}

/**
 * Safely migrates guild-scoped records across Sequelize models that have a `guildId` column.
 * Supports dry-run mode (default: true) so admins can inspect impact before committing.
 */
async function migrateGuildData(models, fromGuildId, toGuildId, { dryRun = true } = {}) {
    const oldId = String(fromGuildId || '').trim();
    const newId = String(toGuildId || '').trim();
    if (!/^\d{17,20}$/.test(oldId) || !/^\d{17,20}$/.test(newId)) {
        throw new SuiteError('Both source and target guild IDs must be valid Discord snowflakes.', {
            code: 'INVALID_GUILD_ID',
            statusCode: 400,
        });
    }
    if (oldId === newId) {
        throw new SuiteError('Source and target guild IDs must be different.', {
            code: 'SAME_GUILD_ID',
            statusCode: 400,
        });
    }

    const report = { fromGuildId: oldId, toGuildId: newId, dryRun, tables: [] };
    for (const [name, model] of Object.entries(models)) {
        if (!model?.rawAttributes?.guildId || typeof model.count !== 'function') continue;
        const count = await model.count({ where: { guildId: oldId } });
        if (count === 0) continue;
        let updated = 0;
        if (!dryRun) {
            const [affected] = await model.update({ guildId: newId }, { where: { guildId: oldId } });
            updated = affected;
        }
        report.tables.push({ model: name, matchingRows: count, updatedRows: updated });
    }
    return report;
}

module.exports = { getPrimaryGuildId, isGuildAllowed, assertGuildAllowed, migrateGuildData };
