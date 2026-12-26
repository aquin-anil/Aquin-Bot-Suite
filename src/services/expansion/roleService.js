/**
 * Advanced Role Management Service
 * Temp/scheduled role assignments, expiration sweep, permission risk analyzer,
 * conflict detection, exclusive groups, and hierarchy snapshots.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const DANGEROUS_PERMS = ['Administrator', 'ManageGuild', 'ManageRoles', 'ManageChannels', 'BanMembers', 'KickMembers', 'ManageWebhooks'];

class RoleService {
    constructor() {
        this.tempRoles = new Map();       // guildId -> Array<assignment>
        this.exclusiveGroups = new Map(); // guildId -> Map<groupName, Set<roleId>>
        this.roleHistory = new Map();     // guildId -> Array<event>
    }

    assignTempRole(guildId, { userId, roleId, durationMs, assignedBy = 'system', reason = '' }) {
        const gId = String(guildId);
        const list = this.tempRoles.get(gId) || [];
        const entry = {
            id: `TR-${Date.now().toString(36).toUpperCase()}`,
            userId: String(userId),
            roleId: String(roleId),
            assignedBy: String(assignedBy),
            reason: String(reason).slice(0, 200),
            expiresAt: Date.now() + Math.max(60000, Number(durationMs) || 3600000),
            expired: false,
        };
        list.push(entry);
        this.tempRoles.set(gId, list);
        this._logHistory(gId, 'temp_assign', entry);
        return entry;
    }

    getDueExpirations(guildId, now = Date.now()) {
        const list = this.tempRoles.get(String(guildId)) || [];
        const due = list.filter((r) => !r.expired && r.expiresAt <= now);
        due.forEach((r) => { r.expired = true; });
        return due;
    }

    _logHistory(guildId, action, entry) {
        const list = this.roleHistory.get(guildId) || [];
        list.push({ action, ...entry, at: new Date().toISOString() });
        if (list.length > 200) list.shift();
        this.roleHistory.set(guildId, list);
    }

    analyzeRolePermissions(roles = []) {
        const findings = [];
        for (const role of roles) {
            const perms = Array.isArray(role.permissions) ? role.permissions : [];
            const risky = perms.filter((p) => DANGEROUS_PERMS.includes(p));
            if (risky.length > 0 && !role.managed) {
                findings.push({
                    roleId: role.id,
                    roleName: role.name,
                    riskLevel: risky.includes('Administrator') ? 'critical' : 'high',
                    dangerousPermissions: risky,
                });
            }
        }
        return {
            totalRoles: roles.length,
            riskyRoles: findings.length,
            findings,
        };
    }

    detectConflicts(roles = []) {
        const seenNames = new Map();
        const duplicates = [];
        for (const role of roles) {
            const key = String(role.name || '').trim().toLowerCase();
            if (!key) continue;
            if (seenNames.has(key)) {
                duplicates.push({ name: role.name, ids: [seenNames.get(key), role.id] });
            } else {
                seenNames.set(key, role.id);
            }
        }
        return { duplicateNames: duplicates };
    }

    formatHierarchy(roles = []) {
        return [...roles]
            .sort((a, b) => (b.position || 0) - (a.position || 0))
            .slice(0, 20)
            .map((r, i) => `\`${String(i + 1).padStart(2, '0')}.\` **${r.name}** (pos ${r.position ?? 0}, members ${r.memberCount ?? '?'})`);
    }
}

const roleService = new RoleService();
module.exports = { RoleService, roleService, DANGEROUS_PERMS };
