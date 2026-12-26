/**
 * Shard, Gateway, Memory, Database & Worker Health Telemetry
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const os = require('os');
const { BRANDING } = require('./branding');

class HealthMonitor {
    constructor() {
        this.startedAt = Date.now();
        this.counters = {
            commandsExecuted: 0,
            commandErrors: 0,
            aiRequests: 0,
            aiFailures: 0,
            ticketsCreated: 0,
            ticketsDeflected: 0,
            automodActions: 0,
        };
        this.lastError = null;
    }

    increment(metric, amount = 1) {
        if (Object.prototype.hasOwnProperty.call(this.counters, metric)) {
            this.counters[metric] += amount;
        }
    }

    recordError(errorId, message) {
        this.counters.commandErrors += 1;
        this.lastError = {
            errorId,
            message: String(message || '').slice(0, 200),
            at: new Date().toISOString(),
        };
    }

    getSnapshot(client = null, dbStatus = 'unknown') {
        const mem = process.memoryUsage();
        const uptimeMs = Date.now() - this.startedAt;
        const shardId = client?.shard?.ids?.[0] ?? 0;
        const shardCount = client?.shard?.count ?? 1;

        return {
            ...BRANDING.exportMetadata('health_telemetry'),
            status: client?.isReady?.() ? 'operational' : 'initializing',
            uptimeSeconds: Math.floor(uptimeMs / 1000),
            gatewayPingMs: client?.ws?.ping ?? -1,
            shard: { id: shardId, count: shardCount },
            guilds: client?.guilds?.cache?.size ?? 0,
            users: client?.users?.cache?.size ?? 0,
            database: dbStatus,
            memory: {
                rssMb: +(mem.rss / 1024 / 1024).toFixed(2),
                heapUsedMb: +(mem.heapUsed / 1024 / 1024).toFixed(2),
                heapTotalMb: +(mem.heapTotal / 1024 / 1024).toFixed(2),
            },
            system: {
                nodeVersion: process.version,
                platform: os.platform(),
                loadAvg: os.loadavg().map((n) => +n.toFixed(2)),
                cpuCount: os.cpus().length,
            },
            counters: { ...this.counters },
            lastError: this.lastError,
        };
    }
}

const healthMonitor = new HealthMonitor();

module.exports = { HealthMonitor, healthMonitor };
