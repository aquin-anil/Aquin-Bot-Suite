/**
 * /member — Advanced Member Management (Notes, Tags, Timezone, Directory, GDPR Export/Delete)
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder, AttachmentBuilder, PermissionFlagsBits } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { memberService } = require('../../services/expansion/memberService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('member')
        .setDescription('Advanced member profiles, notes, tags, timezones, directory & GDPR export/delete')
        .addSubcommand((s) => s.setName('note').setDescription('Add a staff note to a member')
            .addUserOption((o) => o.setName('user').setDescription('Target member').setRequired(true))
            .addStringOption((o) => o.setName('text').setDescription('Note text').setRequired(true)))
        .addSubcommand((s) => s.setName('tag').setDescription('Add a tag to a member')
            .addUserOption((o) => o.setName('user').setDescription('Target member').setRequired(true))
            .addStringOption((o) => o.setName('tag').setDescription('Tag name').setRequired(true)))
        .addSubcommand((s) => s.setName('timezone').setDescription('Set your IANA timezone (e.g. Asia/Kolkata)')
            .addStringOption((o) => o.setName('tz').setDescription('IANA timezone').setRequired(true)))
        .addSubcommand((s) => s.setName('directory').setDescription('Search the member directory by tag or bio')
            .addStringOption((o) => o.setName('query').setDescription('Search keyword').setRequired(true)))
        .addSubcommand((s) => s.setName('export').setDescription('Export your stored member data (JSON)'))
        .addSubcommand((s) => s.setName('delete-data').setDescription('Delete your stored member data from this server')),

    name: 'member',
    aliases: ['mbr', 'directory'],
    category: 'utility',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guildId = interactionOrMessage.guildId || 'global';
        const actorId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'export');

        if (sub === 'note') {
            if (isSlash && !interactionOrMessage.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
                return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Permission Required', body: 'Requires `Moderate Members` permission.', accentColor: BRANDING.dangerColor }), { ephemeral: true }));
            }
            const user = interactionOrMessage.options.getUser('user', true);
            const note = memberService.addNote(guildId, user.id, { text: interactionOrMessage.options.getString('text', true), authorId: actorId });
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Member Note Added', body: `**User:** <@${user.id}>\n**ID:** \`${note.id}\`\n**Note:** ${note.text}`, accentColor: BRANDING.successColor }), { ephemeral: true }));
        }

        if (sub === 'tag') {
            const user = interactionOrMessage.options.getUser('user', true);
            const tags = memberService.addTag(guildId, user.id, interactionOrMessage.options.getString('tag', true));
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Member Tags Updated', body: `**User:** <@${user.id}>\n**Tags:** ${tags.map((t) => `\`${t}\``).join(', ')}`, accentColor: BRANDING.successColor })));
        }

        if (sub === 'timezone') {
            const tz = isSlash ? interactionOrMessage.options.getString('tz', true) : (args[1] || 'UTC');
            try {
                memberService.setTimezone(guildId, actorId, tz);
                return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Timezone Updated', body: `Your timezone is now \`${tz}\`.`, accentColor: BRANDING.successColor })));
            } catch (e) {
                return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Invalid Timezone', body: e.message, accentColor: BRANDING.dangerColor }), { ephemeral: true }));
            }
        }

        if (sub === 'directory') {
            const q = isSlash ? interactionOrMessage.options.getString('query', true) : args.slice(1).join(' ');
            const hits = memberService.searchDirectory(guildId, q);
            const body = hits.length
                ? hits.slice(0, 15).map((h) => `<@${h.userId}> — ${h.timezone} ${h.tags.map((t) => `\`${t}\``).join(' ')}`).join('\n')
                : `No members matched \`${q}\`.`;
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: `Member Directory — "${q}"`, body })));
        }

        if (sub === 'delete-data') {
            const deleted = memberService.deleteUserData(guildId, actorId);
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Data Deletion Request', body: deleted ? 'Your member record has been deleted from this server.' : 'No stored record was found for your account.', accentColor: BRANDING.infoColor }), { ephemeral: true }));
        }

        const exported = memberService.exportUserData(guildId, actorId);
        const file = new AttachmentBuilder(Buffer.from(JSON.stringify(exported, null, 2)), { name: `member-data-${actorId}.json` });
        return interactionOrMessage.reply({ content: `Here is your GDPR data export.\n-# ${BRANDING.attribution}`, files: [file], ephemeral: isSlash });
    },
};
