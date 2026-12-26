// Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app



module.exports = {
    name: 'userprofile',
    description: 'Show user profile commands',
    aliases: [],
    async execute(message, args) {
        if (!args || !args.length) {
            return require('../../lib/helpMenu').sendHelp('userprofile', message);
        }
        return require('../../lib/helpMenu').sendHelp('userprofile', message);
    }
};

/**
 * Project: Aquin Bot Suite
 * Owner: Aquin Anil
 * Portfolio: https://v0-aquin.vercel.app
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */