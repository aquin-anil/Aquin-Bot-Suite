/**
 * Background Job Scheduler with Execution History & Graceful Shutdown
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

class JobScheduler {
    constructor() {
        this.jobs = new Map();
        this.history = [];
        this.maxHistory = 100;
    }

    register(name, intervalMs, handler) {
        this.unregister(name);
        const safeInterval = Math.max(5000, Number(intervalMs) || 60000);
        const timer = setInterval(async () => {
            const startedAt = Date.now();
            try {
                await handler();
                this._record(name, 'ok', Date.now() - startedAt);
            } catch (err) {
                this._record(name, 'error', Date.now() - startedAt, err.message);
            }
        }, safeInterval);
        if (typeof timer.unref === 'function') timer.unref();
        this.jobs.set(name, { name, intervalMs: safeInterval, timer, registeredAt: new Date().toISOString() });
        return { name, intervalMs: safeInterval };
    }

    _record(name, status, durationMs, error = null) {
        this.history.unshift({
            name,
            status,
            durationMs,
            error,
            at: new Date().toISOString(),
        });
        if (this.history.length > this.maxHistory) this.history.length = this.maxHistory;
    }

    unregister(name) {
        const job = this.jobs.get(name);
        if (job) {
            clearInterval(job.timer);
            this.jobs.delete(name);
        }
    }

    shutdown() {
        for (const [name] of this.jobs) this.unregister(name);
    }

    status() {
        return {
            activeJobs: [...this.jobs.values()].map((j) => ({ name: j.name, intervalMs: j.intervalMs })),
            recentRuns: this.history.slice(0, 20),
        };
    }
}

const jobScheduler = new JobScheduler();

module.exports = { JobScheduler, jobScheduler };
