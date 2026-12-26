// Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app

module.exports = {
    name: 'transcript',
    description: 'Send the current ticket transcript',
    async execute(message, args) {
        const subcommand = require('../../hybrid/ticket/subcommands/transcript');
        return subcommand.execute(message, args);
    }
};

/**
 * Project: Aquin Bot Suite
 * Owner: Aquin Anil
 * Portfolio: https://v0-aquin.vercel.app
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */