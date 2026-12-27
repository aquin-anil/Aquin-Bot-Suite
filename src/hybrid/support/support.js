// Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app



const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('support')
        .setDescription('Get the support server invite link'),

    name: 'support',
    aliases: [],
    description: 'Get the support server invite link',

    async execute(interactionOrMessage) {
        const config = require('../../config');
        if (!config.SUPPORT_SERVER) {
            return interactionOrMessage.reply('The Vexora support server has not been configured yet. Please check the project maintainer profile for updates.');
        }
        return interactionOrMessage.reply(config.SUPPORT_SERVER);
    }
};

/**
 * Project: Vexora
 * Owner: Aquin Anil
 * Portfolio: https://v0-aquin.vercel.app
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */