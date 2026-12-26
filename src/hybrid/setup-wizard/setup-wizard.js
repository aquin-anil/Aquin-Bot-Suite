/**
 * /setup-wizard — Interactive Setup Wizard, Feature Toggles & Sandbox Dry-Run Tester
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { buildBrandedCard, buildButtonRow, buildSelectRow, v2Payload, ButtonStyle } = require('../../ui/componentsV2');
const { listLocales, setGuildLocale, getGuildLocale } = require('../../i18n');
const { triageMessage } = require('../../services/trustScoreService');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-wizard')
        .setDescription('Interactive setup wizard with feature toggles, i18n, and dry-run tester')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addStringOption((opt) =>
            opt.setName('language')
                .setDescription('Set server language (English, Malayalam, Hindi)')
                .addChoices(
                    { name: 'English (en)', value: 'en' },
                    { name: 'മലയാളം (ml)', value: 'ml' },
                    { name: 'हिन्दी (hi)', value: 'hi' }
                )
        )
        .addStringOption((opt) =>
            opt.setName('dryrun_message')
                .setDescription('Test how AutoMod & Trust Score evaluate a sample message without punishing anyone')
        ),

    name: 'setup-wizard',
    aliases: ['wizard', 'setup'],
    category: 'utility',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guildId = interactionOrMessage.guildId || 'global';
        const lang = isSlash ? interactionOrMessage.options.getString('language') : null;
        const dryRun = isSlash ? interactionOrMessage.options.getString('dryrun_message') : (args.join(' ') || null);

        if (lang) setGuildLocale(guildId, lang);
        const currentLocale = getGuildLocale(guildId);

        const sections = [
            {
                heading: 'Quick Setup Checklist',
                content: [
                    '1. **Ticket AI Desk:** Run `/ticket setup` then add FAQs with `/learn`.',
                    '2. **Security & Trust:** Enable AutoMod & Anti-Nuke protections below.',
                    '3. **AI Router:** Configure OpenRouter, Groq, Gemini, or Hugging Face keys in `.env`.',
                    `4. **Language Pack:** Active locale is \`${currentLocale}\` (${listLocales().map((l) => l.code).join(', ')}).`,
                ].join('\n'),
            },
        ];

        if (dryRun) {
            const evalResult = triageMessage({ content: dryRun, authorTrustScore: 30 });
            sections.push({
                heading: '🧪 Sandbox Dry-Run Result',
                content: [
                    `**Input:** \`${dryRun.slice(0, 120)}\``,
                    `**Decision:** \`${evalResult.decision}\``,
                    `**Flags:** ${evalResult.flags.length ? evalResult.flags.map((f) => f.type).join(', ') : 'None'}`,
                    `**Staff Actions:** ${evalResult.staffButtons.length ? evalResult.staffButtons.join(' / ') : 'No action needed'}`,
                ].join('\n'),
            });
        }

        const card = buildBrandedCard({
            title: `${BRANDING.suiteName} — Interactive Setup Wizard`,
            accentColor: BRANDING.accentColor,
            body: 'Configure modules, language packs, and preview Components V2 layouts with zero side effects.',
            sections,
            actionRows: [
                buildSelectRow({
                    customId: 'aquin_wizard_module',
                    placeholder: 'Choose a module to configure…',
                    options: [
                        { label: 'Ticket AI Support Desk', value: 'tickets', description: 'Panels, SLA, AI deflection & ratings', emoji: '🎫' },
                        { label: 'Security & Trust Score', value: 'security', description: 'AutoMod triage & Anti-Nuke snapshots', emoji: '🛡️' },
                        { label: 'Multi-Provider AI Router', value: 'ai', description: 'OpenRouter / Groq / Gemini / HF', emoji: '🤖' },
                        { label: 'RPG Economy & Community', value: 'economy', description: 'XP, quests, shop, village pet', emoji: '🏆' },
                        { label: 'Minecraft SMP & Study Focus', value: 'integrations', description: 'SMP bridge, radar & Pomodoro', emoji: '🎮' },
                    ],
                }),
                buildButtonRow([
                    { customId: 'aquin_wizard_preview', label: 'Live Preview', emoji: '👁️', style: ButtonStyle.Primary },
                    { customId: 'aquin_wizard_toggle_ai', label: 'Toggle AI Replies', emoji: '⚡', style: ButtonStyle.Secondary },
                    { label: 'Studio Portal', url: BRANDING.portfolioUrl, emoji: '🌐', style: ButtonStyle.Link },
                ]),
            ],
        });

        return interactionOrMessage.reply(v2Payload(card, { ephemeral: isSlash }));
    },
};
