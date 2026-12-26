/**
 * /focus — Student / Focus Mode (Pomodoro Timers & Formula Cheatsheets)
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { startFocusSession, CHEATSHEETS } = require('../../services/suiteIntegrations');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('focus')
        .setDescription('Student & Focus Mode — Pomodoro timer and pinned formula cheatsheets')
        .addSubcommand((sub) =>
            sub.setName('pomodoro')
                .setDescription('Start a Pomodoro study session')
                .addStringOption((o) => o.setName('topic').setDescription('What are you studying?'))
                .addIntegerOption((o) => o.setName('minutes').setDescription('Focus duration (5-180 min)'))
        )
        .addSubcommand((sub) =>
            sub.setName('cheatsheet')
                .setDescription('Display a quick formula/cheatsheet card')
                .addStringOption((o) =>
                    o.setName('subject')
                        .setDescription('Subject pack')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Mathematics', value: 'math' },
                            { name: 'Physics', value: 'physics' },
                            { name: 'Computer Science', value: 'cs' }
                        )
                )
        ),

    name: 'focus',
    aliases: ['pomodoro', 'formula', 'cheatsheet'],
    category: 'utility',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'cheatsheet');

        if (sub === 'pomodoro') {
            const topic = isSlash ? (interactionOrMessage.options.getString('topic') || 'Deep Study') : (args.slice(1).join(' ') || 'Deep Study');
            const minutes = isSlash ? (interactionOrMessage.options.getInteger('minutes') || 25) : 25;
            const session = startFocusSession({
                userId: isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id,
                guildId: interactionOrMessage.guildId || 'dm',
                topic,
                minutes,
            });
            const card = buildBrandedCard({
                title: `Focus Session Started — ${session.topic}`,
                accentColor: BRANDING.infoColor,
                body: `**Duration:** ${session.minutes} minutes (Break: ${session.breakMinutes}m)\n**Ends:** <t:${Math.floor(session.endsAt / 1000)}:R>\n\nMute distracting channels and stay locked in.`,
            });
            return interactionOrMessage.reply(v2Payload(card));
        }

        const subject = isSlash ? interactionOrMessage.options.getString('subject') : (args[1]?.toLowerCase() || 'math');
        const content = CHEATSHEETS[subject] || CHEATSHEETS.math;
        const card = buildBrandedCard({
            title: `Cheatsheet — ${subject.toUpperCase()}`,
            accentColor: BRANDING.accentColor,
            body: content,
        });
        return interactionOrMessage.reply(v2Payload(card));
    },
};
