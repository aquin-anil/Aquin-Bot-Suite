/**
 * /learn & /train-faq — Staff-Trained Ticket AI Knowledge Base Command
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');
const { ticketAiService } = require('../../services/ticketAiService');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('learn')
        .setDescription('Teach the Ticket AI desk a new FAQ/solution (supports review-first mode)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addStringOption((opt) =>
            opt.setName('question').setDescription('Common user question or ticket issue').setRequired(true)
        )
        .addStringOption((opt) =>
            opt.setName('answer').setDescription('Approved solution for the AI to use').setRequired(true)
        )
        .addStringOption((opt) =>
            opt.setName('tags').setDescription('Comma-separated keywords (e.g. billing,role,minecraft)')
        )
        .addBooleanOption((opt) =>
            opt.setName('review_first').setDescription('Queue for admin approval before going live')
        ),

    name: 'learn',
    aliases: ['train-faq', 'kb-add'],
    category: 'tickets',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guildId = interactionOrMessage.guildId;
        const userId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;

        let question;
        let answer;
        let tags = [];
        let reviewFirst = false;

        if (isSlash) {
            question = interactionOrMessage.options.getString('question', true);
            answer = interactionOrMessage.options.getString('answer', true);
            tags = (interactionOrMessage.options.getString('tags') || '').split(',').map((t) => t.trim()).filter(Boolean);
            reviewFirst = interactionOrMessage.options.getBoolean('review_first') || false;
        } else {
            const parts = args.join(' ').split('|').map((s) => s.trim());
            if (parts.length < 2) {
                const errCard = buildBrandedCard({
                    title: 'Usage: learn',
                    accentColor: BRANDING.warningColor,
                    body: 'Use `,learn <question> | <answer>` or the `/learn` slash command.',
                });
                return interactionOrMessage.reply(v2Payload(errCard));
            }
            [question, answer] = parts;
        }

        const entry = ticketAiService.addKnowledgeEntry(guildId, {
            question,
            answer,
            tags,
            addedBy: userId,
            reviewFirst,
        });

        const totalApproved = ticketAiService.getKnowledgeBase(guildId).length;
        const card = buildBrandedCard({
            title: reviewFirst ? 'FAQ Queued for Review' : 'Ticket AI Knowledge Updated',
            accentColor: reviewFirst ? BRANDING.warningColor : BRANDING.successColor,
            body: [
                `**Entry ID:** \`${entry.id}\``,
                `**Status:** \`${entry.status}\``,
                `**Question:** ${entry.question}`,
                `**Answer:** ${entry.answer}`,
                `**Active KB Entries:** ${totalApproved}`,
            ].join('\n'),
        });

        return interactionOrMessage.reply(v2Payload(card, { ephemeral: isSlash }));
    },
};
