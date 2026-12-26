/**
 * /chanmgr — Advanced Channel Management (Modes, Leaderboard, Inactivity Reports)
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { channelService } = require('../../services/expansion/channelService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('chanmgr')
        .setDescription('Configure channel rules (media/image/link/Q&A/read-only) & view activity')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .addSubcommand((s) => s.setName('rule').setDescription('Set content rule mode for a channel')
            .addStringOption((o) => o.setName('mode').setDescription('Channel mode').setRequired(true)
                .addChoices(
                    { name: 'Normal', value: 'normal' },
                    { name: 'Media Only', value: 'media-only' },
                    { name: 'Image Only', value: 'image-only' },
                    { name: 'Link Only', value: 'link-only' },
                    { name: 'Q&A Only', value: 'qa-only' },
                    { name: 'Read Only', value: 'read-only' }
                )))
        .addSubcommand((s) => s.setName('leaderboard').setDescription('Show most active channels'))
        .addSubcommand((s) => s.setName('inactive').setDescription('List inactive channels (14+ days)')),

    name: 'chanmgr',
    aliases: ['chanrule', 'chstats'],
    category: 'moderation',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guildId = interactionOrMessage.guildId || 'global';
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'leaderboard');

        if (sub === 'rule') {
            const mode = isSlash ? interactionOrMessage.options.getString('mode', true) : (args[1] || 'normal');
            const applied = channelService.setChannelMode(interactionOrMessage.channelId, mode);
            if (!applied) return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Invalid Mode', body: 'Choose normal, media-only, image-only, link-only, qa-only, or read-only.', accentColor: BRANDING.dangerColor })));
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Channel Rule Updated', body: `<#${interactionOrMessage.channelId}> is now set to **${applied}**.`, accentColor: BRANDING.successColor })));
        }

        if (sub === 'inactive') {
            const list = channelService.getInactiveChannels(guildId, 14);
            const body = list.length ? list.map((c) => `• <#${c.channelId}>`).join('\n') : 'No tracked channels have been inactive for 14+ days.';
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Inactive Channel Report', body })));
        }

        const lb = channelService.getLeaderboard(guildId, 10);
        const body = lb.length
            ? lb.map((c, i) => `\`${i + 1}.\` <#${c.channelId}> — **${c.count}** message(s)`).join('\n')
            : 'Channel activity tracking is warming up — check back soon!';
        return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Channel Usage Leaderboard', body })));
    },
};
