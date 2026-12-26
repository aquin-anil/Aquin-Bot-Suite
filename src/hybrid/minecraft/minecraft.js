/**
 * /minecraft — Live PaperMC / Velocity SMP Bridge Status Command
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { fetchMinecraftStatus } = require('../../services/suiteIntegrations');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('minecraft')
        .setDescription('Check live status, online players, and version of a Minecraft SMP server')
        .addStringOption((opt) =>
            opt.setName('host').setDescription('Server hostname or IP (defaults to MC_SERVER_HOST)').setRequired(false)
        )
        .addIntegerOption((opt) =>
            opt.setName('port').setDescription('Server port (default 25565)').setRequired(false)
        ),

    name: 'minecraft',
    aliases: ['mc', 'smp'],
    category: 'utility',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const host = isSlash ? interactionOrMessage.options.getString('host') : args[0];
        const port = isSlash ? (interactionOrMessage.options.getInteger('port') || 25565) : 25565;

        const status = await fetchMinecraftStatus(host, port);
        const card = buildBrandedCard({
            title: status.online ? `Minecraft SMP — Online (${status.host})` : 'Minecraft SMP — Offline',
            accentColor: status.online ? BRANDING.successColor : BRANDING.dangerColor,
            body: status.online
                ? [
                    `**Version:** \`${status.version}\``,
                    `**Players:** \`${status.playersOnline}/${status.playersMax}\``,
                    status.motd ? `**MOTD:** ${status.motd}` : '',
                    status.samplePlayers.length ? `**Online:** ${status.samplePlayers.join(', ')}` : '',
                ].filter(Boolean).join('\n')
                : `Could not reach server: ${status.error || 'Offline'}`,
        });

        return interactionOrMessage.reply(v2Payload(card));
    },
};
