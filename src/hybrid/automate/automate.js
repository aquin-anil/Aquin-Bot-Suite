/**
 * /automate — Keyword, Phrase & ReDoS-Safe Regex Automation Triggers
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { automationService } = require('../../services/expansion/automationService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('automate')
        .setDescription('Create and test keyword, phrase, or safe regex autoresponders')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand((s) => s.setName('add').setDescription('Add a new automation rule')
            .addStringOption((o) => o.setName('name').setDescription('Rule name').setRequired(true))
            .addStringOption((o) => o.setName('type').setDescription('Trigger type').setRequired(true)
                .addChoices({ name: 'Keyword', value: 'keyword' }, { name: 'Phrase', value: 'phrase' }, { name: 'Regex', value: 'regex' }))
            .addStringOption((o) => o.setName('trigger').setDescription('Trigger text/pattern').setRequired(true))
            .addStringOption((o) => o.setName('response').setDescription('Automated reply text').setRequired(true)))
        .addSubcommand((s) => s.setName('list').setDescription('List active automation rules'))
        .addSubcommand((s) => s.setName('remove').setDescription('Remove an automation rule by ID')
            .addStringOption((o) => o.setName('id').setDescription('Rule ID').setRequired(true)))
        .addSubcommand((s) => s.setName('test').setDescription('Dry-run test a message against rules')
            .addStringOption((o) => o.setName('sample').setDescription('Sample message').setRequired(true))),

    name: 'automate',
    aliases: ['auto', 'workflow'],
    category: 'utility',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guildId = interactionOrMessage.guildId || 'global';
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'list');

        if (sub === 'add' && isSlash) {
            try {
                const rule = automationService.addRule(guildId, {
                    name: interactionOrMessage.options.getString('name', true),
                    triggerType: interactionOrMessage.options.getString('type', true),
                    triggerValue: interactionOrMessage.options.getString('trigger', true),
                    responseText: interactionOrMessage.options.getString('response', true),
                });
                return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Automation Rule Created', accentColor: BRANDING.successColor, body: `**ID:** \`${rule.id}\`\n**Name:** ${rule.name}\n**Trigger:** \`${rule.triggerType}\` → \`${rule.triggerValue}\`` })));
            } catch (err) {
                return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Invalid Rule', accentColor: BRANDING.dangerColor, body: err.message }), { ephemeral: true }));
            }
        }

        if (sub === 'remove' && isSlash) {
            const ok = automationService.removeRule(guildId, interactionOrMessage.options.getString('id', true));
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: ok ? 'Rule Removed' : 'Rule Not Found', body: ok ? 'Automation rule deleted.' : 'Check `/automate list` for valid IDs.', accentColor: ok ? BRANDING.successColor : BRANDING.warningColor })));
        }

        if (sub === 'test' && isSlash) {
            const sample = interactionOrMessage.options.getString('sample', true);
            const hits = automationService.evaluateMessage(guildId, sample, 'dryrun');
            const body = hits.length ? hits.map((h) => `• **${h.name}** (\`${h.id}\`): ${h.responseText}`).join('\n') : 'No automation rules matched that message.';
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Automation Dry-Run', body })));
        }

        const rules = automationService.listRules(guildId);
        const body = rules.length
            ? rules.map((r) => `• \`${r.id}\` **${r.name}** (\`${r.triggerType}\`: \`${r.triggerValue}\`) — ${r.executionCount} hits`).join('\n')
            : 'No automation rules configured yet. Use `/automate add`.';
        return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: `Automation Rules (${rules.length})`, body })));
    },
};
