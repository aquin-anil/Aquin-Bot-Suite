// Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app

module.exports = {
    name: 'claim',
    description: 'Claim the current ticket',
    async execute(message, args) {
        const subcommand = require('../../hybrid/ticket/subcommands/claim');
        return subcommand.execute(message, args);
    }
};

/**
 * Project: Aquin Bot Suite
 * Owner: Aquin Anil
 * Portfolio: https://v0-aquin.vercel.app
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */