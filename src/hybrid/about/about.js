/**
 * /about & /credits — Ownership, Portfolio & Legal Attribution Command
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { buildBrandedCard, buildButtonRow, v2Payload, ButtonStyle } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('about')
        .setDescription(`About ${BRANDING.suiteName}, owner Aquin Anil, credits, and license notice`),

    name: 'about',
    aliases: ['credits', 'owner', 'info-suite'],
    category: 'information',

    async execute(interactionOrMessage) {
        const card = buildBrandedCard({
            title: `${BRANDING.suiteName} v${BRANDING.version}`,
            accentColor: BRANDING.accentColor,
            body: [
                `All-in-one Discord bot combining **Enterprise Ticket AI**, **Multi-Provider AI Routing**, **Security & Trust Scoring**, **RPG Economy**, **Minecraft SMP Bridge**, and **Student Focus Mode**.`,
                '',
                `**Owner & Maintainer:** ${BRANDING.owner}`,
                `**Portfolio:** ${BRANDING.portfolioUrl}`,
                `**Version:** \`v${BRANDING.version}\``,
                `**License:** ${BRANDING.licenseName}`,
                '',
                `Vexora is maintained by **${BRANDING.owner}**. This project continues an existing codebase with permission; inherited and third-party materials remain subject to their applicable terms. See \`THIRD-PARTY-NOTICES.md\`.`,
            ].join('\n'),
            actionRows: [
                buildButtonRow([
                    { label: 'Visit Portfolio', url: BRANDING.portfolioUrl, emoji: '🌐', style: ButtonStyle.Link },
                ]),
            ],
        });

        return interactionOrMessage.reply(v2Payload(card));
    },
};
