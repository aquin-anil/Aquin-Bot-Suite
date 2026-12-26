/**
 * /health — Shard, Gateway, DB, Task Runner & Command Sync Telemetry
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { healthMonitor } = require('../../core/health');
const { taskRunner } = require('../../workers/taskRunner');
const { db } = require('../../repositories/databaseRepository');
const { getCommandSyncReport } = require('../../lib/commandLoader');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('health')
        .setDescription('Show live shard, gateway, database, worker, and command sync telemetry'),

    name: 'health',
    aliases: ['telemetry', 'diag'],
    category: 'information',

    async execute(interactionOrMessage) {
        const client = interactionOrMessage.client;
        const dbHealth = await db.healthCheck().catch(() => ({ ok: false, status: 'disconnected', latencyMs: -1 }));
        const snap = healthMonitor.getSnapshot(client, dbHealth.status);
        const workers = taskRunner.getStats();
        const sync = getCommandSyncReport(client);

        const card = buildBrandedCard({
            title: `${BRANDING.suiteName} — Live Telemetry`,
            accentColor: dbHealth.ok ? BRANDING.successColor : BRANDING.warningColor,
            sections: [
                {
                    heading: 'Gateway & Shard',
                    content: `**Status:** \`${snap.status}\` · **Ping:** \`${snap.gatewayPingMs}ms\` · **Shard:** \`${snap.shard.id + 1}/${snap.shard.count}\`\n**Guilds:** \`${snap.guilds}\` · **Uptime:** \`${snap.uptimeSeconds}s\``,
                },
                {
                    heading: 'Memory & Database',
                    content: `**Heap:** \`${snap.memory.heapUsedMb}/${snap.memory.heapTotalMb} MB\` · **RSS:** \`${snap.memory.rssMb} MB\`\n**PostgreSQL:** \`${dbHealth.status}\` (${dbHealth.latencyMs}ms)`,
                },
                {
                    heading: 'Background Workers & Command Sync',
                    content: `**Tasks:** \`${workers.active}\` active / \`${workers.queued}\` queued / \`${workers.completed}\` done\n**Commands:** \`${sync.totalSlash}\` slash · \`${sync.syncedCount}\` synced hybrid`,
                },
            ],
        });

        return interactionOrMessage.reply(v2Payload(card));
    },
};
