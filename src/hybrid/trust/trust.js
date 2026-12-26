/**
 * /trust — Member Trust Score & Verification Ladder Card
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { computeTrustScore } = require('../../services/trustScoreService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('trust')
        .setDescription('Compute soft Trust Score and recommended verification actions for a member')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((opt) =>
            opt.setName('user').setDescription('Member to inspect').setRequired(false)
        ),

    name: 'trust',
    aliases: ['trustscore', 'risk'],
    category: 'moderation',

    async execute(interactionOrMessage) {
        const isSlash = interactionOrMessage.isCommand?.();
        const target = isSlash
            ? (interactionOrMessage.options.getUser('user') || interactionOrMessage.user)
            : (interactionOrMessage.mentions?.users?.first() || interactionOrMessage.author);

        const accountAgeDays = Math.floor((Date.now() - target.createdTimestamp) / (1000 * 60 * 60 * 24));
        const trust = computeTrustScore({
            accountAgeDays,
            hasCustomAvatar: Boolean(target.avatar),
            hasMfa: false,
            verifiedEmail: true,
        });

        const color = trust.tier === 'trusted'
            ? BRANDING.successColor
            : trust.tier === 'standard'
                ? BRANDING.warningColor
                : BRANDING.dangerColor;

        const card = buildBrandedCard({
            title: `Trust Score — ${target.username}`,
            accentColor: color,
            thumbnailUrl: target.displayAvatarURL({ extension: 'png', size: 128 }),
            body: [
                `**Score:** \`${trust.score}/100\` (**${trust.tier.toUpperCase()}**)`,
                `**Account Age:** ${accountAgeDays} days`,
                `**Custom Avatar:** ${target.avatar ? 'Yes' : 'No'}`,
                `**Recommended Controls:** ${trust.recommendedActions.map((a) => `\`${a}\``).join(', ')}`,
            ].join('\n'),
        });

        return interactionOrMessage.reply(v2Payload(card, { ephemeral: isSlash }));
    },
};
