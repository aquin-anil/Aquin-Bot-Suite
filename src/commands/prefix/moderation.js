// Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app



const path = require('path');
const fs = require('fs');

module.exports = {
    name: 'moderation',
    description: 'Show moderation commands',
    aliases: ['mod'],
    async execute(message, args) {
        if (!args || !args.length) {
            return require('../../lib/helpMenu').sendHelp('moderation', message);
        }
        const sub = args[0].toLowerCase();
        const subPath = path.join(__dirname, 'moderation', `${sub}.js`);
        if (fs.existsSync(subPath)) {
            return require(subPath).execute(message, args.slice(1));
        }
        return require('../../lib/helpMenu').sendHelp('moderation', message);
    }
};

/**
 * Project: Aquin Bot Suite
 * Owner: Aquin Anil
 * Portfolio: https://v0-aquin.vercel.app
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */