/**
 * Expansion Database Models (Indexed PostgreSQL / Sequelize Schemas)
 * Covers Member Management, Temp Roles, Automation, Economy Ledger,
 * Server Backups, Moderation Appeals, Ticket Feedback, and Analytics Events.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { DataTypes } = require('sequelize');

function defineExpansionModels(sequelize) {
    const MemberRecord = sequelize.define('MemberRecord', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        userId: { type: DataTypes.STRING(32), allowNull: false },
        timezone: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'UTC' },
        locale: { type: DataTypes.STRING(8), allowNull: false, defaultValue: 'en' },
        bio: { type: DataTypes.TEXT, allowNull: true },
        verified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        notes: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
        tags: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
        bookmarks: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
        history: { type: DataTypes.JSONB, allowNull: false, defaultValue: { joins: [], leaves: [], nicknames: [], roles: [] } },
        onboarding: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
        preferences: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
        lastActiveAt: { type: DataTypes.DATE, allowNull: true },
    }, {
        tableName: 'aqn_member_records',
        timestamps: true,
        indexes: [
            { unique: true, fields: ['guildId', 'userId'] },
            { fields: ['guildId', 'lastActiveAt'] },
        ],
    });

    const TempRoleAssignment = sequelize.define('TempRoleAssignment', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        userId: { type: DataTypes.STRING(32), allowNull: false },
        roleId: { type: DataTypes.STRING(32), allowNull: false },
        assignedBy: { type: DataTypes.STRING(32), allowNull: true },
        reason: { type: DataTypes.STRING(255), allowNull: true },
        expiresAt: { type: DataTypes.DATE, allowNull: false },
        expired: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        notified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    }, {
        tableName: 'aqn_temp_roles',
        timestamps: true,
        indexes: [
            { fields: ['guildId', 'expired', 'expiresAt'] },
            { fields: ['guildId', 'userId', 'roleId'] },
        ],
    });

    const AutomationRule = sequelize.define('AutomationRule', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        name: { type: DataTypes.STRING(80), allowNull: false },
        triggerType: { type: DataTypes.ENUM('keyword', 'phrase', 'regex'), allowNull: false, defaultValue: 'keyword' },
        triggerValue: { type: DataTypes.STRING(255), allowNull: false },
        responseText: { type: DataTypes.TEXT, allowNull: true },
        reactionEmoji: { type: DataTypes.STRING(64), allowNull: true },
        createThread: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        cooldownSeconds: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
        executionCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    }, {
        tableName: 'aqn_automation_rules',
        timestamps: true,
        indexes: [{ fields: ['guildId', 'enabled'] }],
    });

    const EconomyAccount = sequelize.define('EconomyAccount', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        userId: { type: DataTypes.STRING(32), allowNull: false },
        wallet: { type: DataTypes.BIGINT, allowNull: false, defaultValue: 100 },
        bank: { type: DataTypes.BIGINT, allowNull: false, defaultValue: 0 },
        xp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        level: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
        streak: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        lastDailyAt: { type: DataTypes.DATE, allowNull: true },
        lastWeeklyAt: { type: DataTypes.DATE, allowNull: true },
        lastMonthlyAt: { type: DataTypes.DATE, allowNull: true },
        inventory: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
        badges: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    }, {
        tableName: 'aqn_economy_accounts',
        timestamps: true,
        indexes: [
            { unique: true, fields: ['guildId', 'userId'] },
            { fields: ['guildId', 'level', 'xp'] },
        ],
    });

    const TransactionLog = sequelize.define('TransactionLog', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        userId: { type: DataTypes.STRING(32), allowNull: false },
        type: { type: DataTypes.STRING(32), allowNull: false },
        amount: { type: DataTypes.BIGINT, allowNull: false },
        reason: { type: DataTypes.STRING(255), allowNull: true },
    }, {
        tableName: 'aqn_transaction_logs',
        timestamps: true,
        indexes: [{ fields: ['guildId', 'userId', 'createdAt'] }],
    });

    const ServerBackup = sequelize.define('ServerBackup', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        backupCode: { type: DataTypes.STRING(32), allowNull: false, unique: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        createdBy: { type: DataTypes.STRING(32), allowNull: false },
        label: { type: DataTypes.STRING(80), allowNull: true },
        checksum: { type: DataTypes.STRING(64), allowNull: false },
        payload: { type: DataTypes.JSONB, allowNull: false },
    }, {
        tableName: 'aqn_server_backups',
        timestamps: true,
        indexes: [{ fields: ['guildId', 'createdAt'] }],
    });

    const ModerationAppeal = sequelize.define('ModerationAppeal', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        caseId: { type: DataTypes.STRING(32), allowNull: false },
        userId: { type: DataTypes.STRING(32), allowNull: false },
        reason: { type: DataTypes.TEXT, allowNull: false },
        status: { type: DataTypes.ENUM('pending', 'approved', 'denied'), allowNull: false, defaultValue: 'pending' },
        reviewerId: { type: DataTypes.STRING(32), allowNull: true },
        decisionNote: { type: DataTypes.TEXT, allowNull: true },
    }, {
        tableName: 'aqn_mod_appeals',
        timestamps: true,
        indexes: [{ fields: ['guildId', 'status', 'createdAt'] }],
    });

    const AnalyticsEvent = sequelize.define('AnalyticsEvent', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        eventType: { type: DataTypes.STRING(48), allowNull: false },
        userId: { type: DataTypes.STRING(32), allowNull: true },
        channelId: { type: DataTypes.STRING(32), allowNull: true },
        meta: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    }, {
        tableName: 'aqn_analytics_events',
        timestamps: true,
        indexes: [{ fields: ['guildId', 'eventType', 'createdAt'] }],
    });

    const TicketFeedback = sequelize.define('TicketFeedback', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        guildId: { type: DataTypes.STRING(32), allowNull: false },
        ticketId: { type: DataTypes.STRING(64), allowNull: false },
        userId: { type: DataTypes.STRING(32), allowNull: false },
        staffId: { type: DataTypes.STRING(32), allowNull: true },
        stars: { type: DataTypes.INTEGER, allowNull: false },
        comment: { type: DataTypes.TEXT, allowNull: true },
        department: { type: DataTypes.STRING(64), allowNull: true },
    }, {
        tableName: 'aqn_ticket_feedback',
        timestamps: true,
        indexes: [{ fields: ['guildId', 'stars', 'createdAt'] }],
    });

    return {
        MemberRecord,
        TempRoleAssignment,
        AutomationRule,
        EconomyAccount,
        TransactionLog,
        ServerBackup,
        ModerationAppeal,
        AnalyticsEvent,
        TicketFeedback,
    };
}

module.exports = { defineExpansionModels };
