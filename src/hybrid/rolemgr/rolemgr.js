/**
 * /rolemgr — Advanced Role Management (Temp Roles, Permission Risk Analyzer, Conflicts, Hierarchy)
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { roleService } = require('../../services/expansion/roleService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rolemgr')
        .setDescription('Role permission analyzer, conflict detection, hierarchy & temporary roles')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addSubcommand((s) => s.setName('analyze').setDescription('Scan roles for dangerous permissions'))
        .addSubcommand((s) => s.setName('conflicts').setDescription('Detect duplicate/conflicting role names'))
        .addSubcommand((s) => s.setName('hierarchy').setDescription('Visualize top 20 roles in hierarchy'))
        .addSubcommand((s) => s.setName('temp').setDescription('Schedule a temporary role assignment')
            .addUserOption((o) => o.setName('user').setDescription('Target member').setRequired(true))
            .addRoleOption((o) => o.setName('role').setDescription('Role to assign').setRequired(true))
            .addIntegerOption((o) => o.setName('minutes').setDescription('Duration in minutes').setRequired(true))),

    name: 'rolemgr',
    aliases: ['roleanalyze', 'temprole'],
    category: 'moderation',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guild = interactionOrMessage.guild;
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'analyze');
        const roles = guild?.roles?.cache
            ? [...guild.roles.cache.values()].map((r) => ({
                id: r.id, name: r.name, position: r.position, managed: r.managed,
                memberCount: r.members?.size ?? 0,
                permissions: r.permissions?.toArray?.() || [],
            }))
            : [];

        if (sub === 'conflicts') {
            const { duplicateNames } = roleService.detectConflicts(roles);
            const body = duplicateNames.length
                ? duplicateNames.map((d) => `**${d.name}** — IDs: \`${d.ids.join('`, `')}\``).join('\n')
                : 'No duplicate or conflicting role names detected.';
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Role Conflict Detection', body, accentColor: duplicateNames.length ? BRANDING.warningColor : BRANDING.successColor })));
        }

        if (sub === 'hierarchy') {
            const lines = roleService.formatHierarchy(roles);
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: `Role Hierarchy (${roles.length} total)`, body: lines.join('\n') || 'No roles found.' })));
        }

        if (sub === 'temp' && isSlash) {
            const user = interactionOrMessage.options.getUser('user', true);
            const role = interactionOrMessage.options.getRole('role', true);
            const minutes = interactionOrMessage.options.getInteger('minutes', true);
            const member = await guild.members.fetch(user.id).catch(() => null);
            if (member) await member.roles.add(role.id, `Temporary role (${minutes}m)`).catch(() => {});
            const entry = roleService.assignTempRole(guild.id, { userId: user.id, roleId: role.id, durationMs: minutes * 60000, assignedBy: interactionOrMessage.user.id });
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: 'Temporary Role Assigned',
                accentColor: BRANDING.successColor,
                body: `**User:** <@${user.id}>\n**Role:** <@&${role.id}>\n**Expires:** <t:${Math.floor(entry.expiresAt / 1000)}:R>\n**ID:** \`${entry.id}\``,
            })));
        }

        const report = roleService.analyzeRolePermissions(roles);
        const body = report.findings.length
            ? report.findings.slice(0, 12).map((f) => `• **${f.roleName}** (\`${f.riskLevel}\`): ${f.dangerousPermissions.join(', ')}`).join('\n')
            : 'All non-managed roles look clean with no high-risk permissions.';
        return interactionOrMessage.reply(v2Payload(buildBrandedCard({
            title: `Permission Risk Analysis (${report.riskyRoles}/${report.totalRoles} flagged)`,
            accentColor: report.riskyRoles ? BRANDING.warningColor : BRANDING.successColor,
            body,
        })));
    },
};
