/**
 * /appeal — Moderation Punishment Appeals & Staff Review Queue
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

const appealsStore = new Map(); // guildId -> Array<appeal>

module.exports = {
    data: new SlashCommandBuilder()
        .setName('appeal')
        .setDescription('Submit or review moderation punishment appeals')
        .addSubcommand((s) => s.setName('submit').setDescription('Submit a moderation appeal')
            .addStringOption((o) => o.setName('case_id').setDescription('Moderation case ID').setRequired(true))
            .addStringOption((o) => o.setName('reason').setDescription('Why this punishment should be reviewed').setRequired(true)))
        .addSubcommand((s) => s.setName('list').setDescription('List pending appeals (staff)'))
        .addSubcommand((s) => s.setName('review').setDescription('Approve or deny an appeal (staff)')
            .addStringOption((o) => o.setName('appeal_id').setDescription('Appeal ID').setRequired(true))
            .addStringOption((o) => o.setName('decision').setDescription('Decision').setRequired(true)
                .addChoices({ name: 'Approve', value: 'approved' }, { name: 'Deny', value: 'denied' }))
            .addStringOption((o) => o.setName('note').setDescription('Optional decision note'))),

    name: 'appeal',
    aliases: ['appeals'],
    category: 'moderation',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guildId = interactionOrMessage.guildId || 'global';
        const actorId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'list');
        const list = appealsStore.get(guildId) || [];

        if (sub === 'submit' && isSlash) {
            const appeal = {
                id: `APL-${Date.now().toString(36).toUpperCase()}`,
                caseId: interactionOrMessage.options.getString('case_id', true),
                userId: actorId,
                reason: interactionOrMessage.options.getString('reason', true).slice(0, 800),
                status: 'pending',
                at: new Date().toISOString(),
            };
            list.push(appeal);
            appealsStore.set(guildId, list);
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: 'Appeal Submitted',
                accentColor: BRANDING.infoColor,
                body: `**Appeal ID:** \`${appeal.id}\`\n**Case ID:** \`${appeal.caseId}\`\n**Status:** \`pending\``,
            }), { ephemeral: true }));
        }

        if (isSlash && !interactionOrMessage.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Permission Required', body: 'Requires `Moderate Members`.', accentColor: BRANDING.dangerColor }), { ephemeral: true }));
        }

        if (sub === 'review' && isSlash) {
            const id = interactionOrMessage.options.getString('appeal_id', true);
            const decision = interactionOrMessage.options.getString('decision', true);
            const item = list.find((a) => a.id === id);
            if (!item) return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Appeal Not Found', body: `No appeal found with ID \`${id}\`.`, accentColor: BRANDING.warningColor }), { ephemeral: true }));
            item.status = decision;
            item.reviewerId = actorId;
            item.note = interactionOrMessage.options.getString('note') || '';
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: `Appeal ${decision.toUpperCase()}`,
                accentColor: decision === 'approved' ? BRANDING.successColor : BRANDING.dangerColor,
                body: `**ID:** \`${item.id}\`\n**User:** <@${item.userId}>\n**Case:** \`${item.caseId}\``,
            })));
        }

        const pending = list.filter((a) => a.status === 'pending');
        const body = pending.length
            ? pending.map((a) => `• \`${a.id}\` (Case \`${a.caseId}\`) by <@${a.userId}> — ${a.reason.slice(0, 80)}`).join('\n')
            : 'No pending appeals in the review queue.';
        return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: `Appeal Review Queue (${pending.length})`, body })));
    },
};
