/**
 * Off-Event-Loop Background Task Runner
 * Prevents Canvas rendering, bulk dumps, AI calls, and backups from blocking the Discord gateway loop.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SuiteError } = require('../core/errors');

class TaskRunner {
    constructor({ concurrency = 4, defaultTimeoutMs = 30000 } = {}) {
        this.concurrency = concurrency;
        this.defaultTimeoutMs = defaultTimeoutMs;
        this.active = 0;
        this.queue = [];
        this.stats = { completed: 0, failed: 0, timedOut: 0 };
    }

    enqueue(name, taskFn, { timeoutMs = this.defaultTimeoutMs } = {}) {
        return new Promise((resolve, reject) => {
            this.queue.push({ name, taskFn, timeoutMs, resolve, reject });
            this._drain();
        });
    }

    _drain() {
        while (this.active < this.concurrency && this.queue.length > 0) {
            const job = this.queue.shift();
            this.active += 1;
            this._executeJob(job);
        }
    }

    _executeJob(job) {
        let settled = false;
        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            this.active -= 1;
            this.stats.timedOut += 1;
            job.reject(new SuiteError(`Background task "${job.name}" timed out after ${job.timeoutMs}ms`, {
                code: 'TASK_TIMEOUT',
                statusCode: 504,
            }));
            this._drain();
        }, job.timeoutMs);

        // Defer execution off current gateway tick
        setImmediate(async () => {
            try {
                const result = await job.taskFn();
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                this.active -= 1;
                this.stats.completed += 1;
                job.resolve(result);
            } catch (error) {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                this.active -= 1;
                this.stats.failed += 1;
                job.reject(error);
            } finally {
                this._drain();
            }
        });
    }

    getStats() {
        return {
            active: this.active,
            queued: this.queue.length,
            concurrency: this.concurrency,
            ...this.stats,
        };
    }
}

const taskRunner = new TaskRunner();

module.exports = { TaskRunner, taskRunner };
