/**
 * Unified Database Repository Interface
 * Consolidates raw PostgreSQL pool (`pg.js`) and Sequelize ORM (`sequelize.js`)
 * with safe migrations, structured error IDs, and transaction helpers.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const pg = require('../data/pg');
const sequelize = require('../data/sequelize');
const models = require('../data/models');
const { SuiteError } = require('../core/errors');

class DatabaseRepository {
    constructor() {
        this.pg = pg;
        this.sequelize = sequelize;
        this.models = models;
        this.status = 'unknown';
    }

    async initialize() {
        try {
            await this.sequelize.authenticate();
            await this.models.dbReady;
            this.status = 'connected';
            return { ok: true, status: this.status };
        } catch (error) {
            this.status = 'degraded';
            throw new SuiteError('Database initialization failed', {
                code: 'DB_INIT',
                cause: error,
            });
        }
    }

    getModel(name) {
        const model = this.models[name];
        if (!model) {
            throw new SuiteError(`Unknown database model: ${name}`, {
                code: 'DB_MODEL_MISSING',
                statusCode: 400,
            });
        }
        return model;
    }

    async findOne(modelName, where = {}, options = {}) {
        try {
            return await this.getModel(modelName).findOne({ where, ...options });
        } catch (error) {
            throw new SuiteError(`Query findOne failed on ${modelName}`, {
                code: 'DB_READ',
                cause: error,
            });
        }
    }

    async findAll(modelName, where = {}, options = {}) {
        try {
            return await this.getModel(modelName).findAll({ where, ...options });
        } catch (error) {
            throw new SuiteError(`Query findAll failed on ${modelName}`, {
                code: 'DB_READ',
                cause: error,
            });
        }
    }

    async upsert(modelName, values, conflictFields = undefined) {
        try {
            const opts = conflictFields ? { conflictFields } : {};
            return await this.getModel(modelName).upsert(values, opts);
        } catch (error) {
            throw new SuiteError(`Query upsert failed on ${modelName}`, {
                code: 'DB_WRITE',
                cause: error,
            });
        }
    }

    async transaction(handler) {
        const tx = await this.sequelize.transaction();
        try {
            const result = await handler(tx);
            await tx.commit();
            return result;
        } catch (error) {
            await tx.rollback();
            throw new SuiteError('Database transaction rolled back', {
                code: 'DB_TX',
                cause: error,
            });
        }
    }

    /** Parameterized raw SQL helper (delegates to unified pg pool) */
    async query(sql, params = []) {
        try {
            return await this.pg.query(sql, params);
        } catch (error) {
            throw new SuiteError('Raw SQL query failed', {
                code: 'DB_SQL',
                cause: error,
            });
        }
    }

    async healthCheck() {
        const start = Date.now();
        try {
            await this.sequelize.query('SELECT 1');
            this.status = 'connected';
            return { ok: true, status: this.status, latencyMs: Date.now() - start };
        } catch (error) {
            this.status = 'disconnected';
            return { ok: false, status: this.status, error: error.message, latencyMs: Date.now() - start };
        }
    }
}

const db = new DatabaseRepository();

module.exports = { DatabaseRepository, db };
