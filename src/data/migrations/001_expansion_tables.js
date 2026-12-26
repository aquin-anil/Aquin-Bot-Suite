/**
 * Migration 001 — Creates Expansion Tables & Indexes Safely (Idempotent)
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { defineExpansionModels } = require('../models/ExpansionModels');

async function up(sequelize) {
    const models = defineExpansionModels(sequelize);
    for (const model of Object.values(models)) {
        await model.sync({ alter: false });
    }
    return Object.keys(models);
}

async function down(sequelize) {
    const models = defineExpansionModels(sequelize);
    for (const model of Object.values(models).reverse()) {
        await model.drop();
    }
}

module.exports = { name: '001_expansion_tables', up, down };
