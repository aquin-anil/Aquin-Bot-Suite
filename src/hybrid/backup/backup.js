/**
 * /backup — Server Backup Snapshot, SHA-256 Integrity Verify & Diff
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { backupService } = require('../../services/expansion/backupService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('backup')
        .setDescription('Create, list, verify (SHA-256), and compare server configuration backups')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand((s) => s.setName('create').setDescription('Create a new server snapshot')
            .addStringOption((o) => o.setName('label').setDescription('Optional backup label')))
        .addSubcommand((s) => s.setName('list').setDescription('List stored backups'))
        .addSubcommand((s) => s.setName('verify').setDescription('Verify backup SHA-256 checksum')
            .addStringOption((o) => o.setName('code').setDescription('Backup code').setRequired(true)))
        .addSubcommand((s) => s.setName('diff').setDescription('Compare two backups')
            .addStringOption((o) => o.setName('from').setDescription('Older backup code').setRequired(true))
            .addStringOption((o) => o.setName('to').setDescription('Newer backup code').setRequired(true))),

    name: 'backup',
    aliases: ['bkp', 'snapshot'],
    category: 'moderation',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guild = interactionOrMessage.guild;
        const guildId = guild?.id || 'global';
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'list');

        if (sub === 'create') {
            const label = isSlash ? (interactionOrMessage.options.getString('label') || 'Manual Backup') : (args.slice(1).join(' ') || 'Manual Backup');
            const actorId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
            const bkp = backupService.createSnapshot(guild, { createdBy: actorId, label });
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: 'Server Backup Created',
                accentColor: BRANDING.successColor,
                body: `**Code:** \`${bkp.code}\`\n**Label:** ${bkp.label}\n**Roles:** ${bkp.payload.roleCount} · **Channels:** ${bkp.payload.channelCount}\n**SHA-256:** \`${bkp.checksum.slice(0, 16)}…\``,
            }), { ephemeral: isSlash }));
        }

        if (sub === 'verify' && isSlash) {
            const res = backupService.verifyIntegrity(guildId, interactionOrMessage.options.getString('code', true));
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: res.ok ? 'Backup Integrity Verified' : 'Integrity Check Failed',
                accentColor: res.ok ? BRANDING.successColor : BRANDING.dangerColor,
                body: res.ok ? `Checksum verified for \`${res.code}\`.` : (res.error || 'Checksum mismatch detected!'),
            }), { ephemeral: true }));
        }

        if (sub === 'diff' && isSlash) {
            const diff = backupService.diffBackups(guildId, interactionOrMessage.options.getString('from', true), interactionOrMessage.options.getString('to', true));
            if (!diff) return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Backup Not Found', body: 'Check `/backup list` for valid codes.', accentColor: BRANDING.warningColor }), { ephemeral: true }));
            const body = diff.changes.length
                ? diff.changes.map((c) => `• **${c.key}**: \`${c.before}\` → \`${c.after}\``).join('\n')
                : 'No structural differences detected.';
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: `Backup Diff (${diff.totalChanges} changes)`, body })));
        }

        const list = backupService.listBackups(guildId);
        const body = list.length
            ? list.slice(0, 15).map((b) => `• \`${b.code}\` — **${b.label}** (${b.createdAt.slice(0, 10)})`).join('\n')
            : 'No backups yet. Run `/backup create`.';
        return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: `Stored Backups (${list.length})`, body })));
    },
};
