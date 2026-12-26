/**
 * Server Backup, Integrity Check (SHA-256), Comparison & Retention Service
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const crypto = require('crypto');
const { BRANDING } = require('../../core/branding');
const { diffGuildConfigBackup } = require('../trustScoreService');

function computeChecksum(payload) {
    return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

class BackupService {
    constructor() {
        this.backups = new Map(); // guildId -> Array<backup>
    }

    createSnapshot(guild, { createdBy = 'system', label = 'Manual Backup' } = {}) {
        const roles = guild?.roles?.cache
            ? [...guild.roles.cache.values()].map((r) => ({ id: r.id, name: r.name, color: r.color, position: r.position }))
            : [];
        const channels = guild?.channels?.cache
            ? [...guild.channels.cache.values()].map((c) => ({ id: c.id, name: c.name, type: c.type, parentId: c.parentId || null }))
            : [];

        const payload = {
            ...BRANDING.exportMetadata('server_backup_snapshot'),
            guildName: guild?.name || 'Unknown Server',
            roleCount: roles.length,
            channelCount: channels.length,
            roles,
            channels,
        };
        const checksum = computeChecksum(payload);
        const backup = {
            code: `BKP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
            guildId: String(guild?.id || 'global'),
            createdBy: String(createdBy),
            label: String(label).slice(0, 80),
            checksum,
            createdAt: new Date().toISOString(),
            payload,
        };

        const list = this.backups.get(backup.guildId) || [];
        list.unshift(backup);
        if (list.length > 25) list.length = 25; // retention policy
        this.backups.set(backup.guildId, list);
        return backup;
    }

    listBackups(guildId) {
        return (this.backups.get(String(guildId)) || []).map(({ payload, ...meta }) => meta);
    }

    verifyIntegrity(guildId, code) {
        const found = (this.backups.get(String(guildId)) || []).find((b) => b.code === code);
        if (!found) return { ok: false, error: 'Backup not found' };
        const actual = computeChecksum(found.payload);
        return { ok: actual === found.checksum, code, expected: found.checksum, actual };
    }

    diffBackups(guildId, codeA, codeB) {
        const list = this.backups.get(String(guildId)) || [];
        const a = list.find((b) => b.code === codeA);
        const b = list.find((b) => b.code === codeB);
        if (!a || !b) return null;
        return diffGuildConfigBackup(
            { roleCount: a.payload.roleCount, channelCount: a.payload.channelCount, guildName: a.payload.guildName },
            { roleCount: b.payload.roleCount, channelCount: b.payload.channelCount, guildName: b.payload.guildName }
        );
    }
}

const backupService = new BackupService();
module.exports = { BackupService, backupService, computeChecksum };
