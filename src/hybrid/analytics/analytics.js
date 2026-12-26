/**
 * /analytics — Server Health Score, Weekly Digest, Feature Toggles & CSV Export
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, AttachmentBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { featureFlags } = require('../../core/featureFlags');
const { backupService } = require('../../services/expansion/backupService');
const { channelService } = require('../../services/expansion/channelService');
const { computeServerHealthScore, computeEngagementScore, generateWeeklyDigest, toCSV } = require('../../services/expansion/analyticsService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('analytics')
        .setDescription('Server Health Score, weekly digest, module toggles & CSV exports')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand((s) => s.setName('health-score').setDescription('Compute Server Health Score & recommendations'))
        .addSubcommand((s) => s.setName('digest').setDescription('Generate a weekly community digest'))
        .addSubcommand((s) => s.setName('modules').setDescription('View or toggle independent server modules')
            .addStringOption((o) => o.setName('module').setDescription('Module name to toggle'))
            .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable')))
        .addSubcommand((s) => s.setName('export-csv').setDescription('Export channel activity analytics as CSV')),

    name: 'analytics',
    aliases: ['digest', 'healthscore', 'modules'],
    category: 'information',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guild = interactionOrMessage.guild;
        const guildId = guild?.id || 'global';
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'health-score');

        if (sub === 'modules') {
            const mod = isSlash ? interactionOrMessage.options.getString('module') : args[1];
            const enabled = isSlash ? interactionOrMessage.options.getBoolean('enabled') : null;
            if (mod && enabled !== null) {
                const updated = featureFlags.setEnabled(guildId, mod, enabled);
                if (!updated) return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Unknown Module', body: `Module \`${mod}\` not found.`, accentColor: BRANDING.dangerColor })));
            }
            const flags = featureFlags.getAll(guildId);
            const body = Object.entries(flags).map(([k, v]) => `${v ? '🟢' : '⚪'} \`${k}\``).join('  ');
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Independent Module Toggles', body })));
        }

        const topChannels = channelService.getLeaderboard(guildId, 10);
        const hasBackups = backupService.listBackups(guildId).length > 0;
        const health = computeServerHealthScore({
            activeMemberRatio: 0.55,
            ticketsResolvedRatio: 0.85,
            riskyRoleCount: 0,
            hasBackups,
            hasLogging: true,
        });

        if (sub === 'export-csv') {
            const csv = toCSV(topChannels.length ? topChannels : [{ channelId: 'none', count: 0, lastMessageAt: '' }]);
            const file = new AttachmentBuilder(Buffer.from(csv, 'utf8'), { name: `analytics-${guildId}.csv` });
            return interactionOrMessage.reply({ content: `Channel activity CSV export.\n-# ${BRANDING.attribution}`, files: [file], ephemeral: isSlash });
        }

        if (sub === 'digest') {
            const engagement = computeEngagementScore({
                messagesPerDay: topChannels.reduce((s, c) => s + c.count, 0),
                memberCount: guild?.memberCount || 1,
            });
            const digest = generateWeeklyDigest({ guildName: guild?.name || 'Server', health, engagementScore: engagement, topChannels: topChannels.slice(0, 5) });
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Weekly Digest Preview', body: digest, includeFooter: false })));
        }

        const recs = health.recommendations.length
            ? health.recommendations.map((r) => `• ${r}`).join('\n')
            : 'Everything looks well-configured!';
        return interactionOrMessage.reply(v2Payload(buildBrandedCard({
            title: `Server Health Score — ${health.score}/100 (Grade ${health.grade})`,
            accentColor: health.score >= 70 ? BRANDING.successColor : BRANDING.warningColor,
            body: `**Backups:** ${hasBackups ? 'Configured' : 'Missing'}\n\n**Recommendations:**\n${recs}`,
        })));
    },
};
