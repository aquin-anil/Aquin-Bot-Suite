/**
 * Rate Limiting, Discord API Retry/Backoff & Input Validation
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SuiteError } = require('./errors');

class SlidingWindowRateLimiter {
    constructor() {
        this.buckets = new Map();
    }

    consume(key, { maxRequests = 5, windowMs = 10000 } = {}) {
        const now = Date.now();
        const cutoff = now - windowMs;
        const list = (this.buckets.get(key) || []).filter((ts) => ts > cutoff);
        if (list.length >= maxRequests) {
            const retryAfterMs = list[0] + windowMs - now;
            return { allowed: false, remaining: 0, retryAfterMs: Math.max(100, retryAfterMs) };
        }
        list.push(now);
        this.buckets.set(key, list);
        return { allowed: true, remaining: maxRequests - list.length, retryAfterMs: 0 };
    }

    clear(key) {
        this.buckets.delete(key);
    }
}

async function withRateLimitRetry(fn, { retries = 3, baseDelayMs = 500 } = {}) {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await fn();
        } catch (err) {
            lastError = err;
            const retryAfter = err?.rawError?.retry_after
                ? err.rawError.retry_after * 1000
                : err?.status === 429
                    ? baseDelayMs * Math.pow(2, attempt)
                    : null;
            if (retryAfter === null || attempt === retries) throw err;
            await new Promise((r) => setTimeout(r, Math.min(retryAfter, 10000)));
        }
    }
    throw lastError;
}

const validators = {
    isSnowflake(value) {
        return typeof value === 'string' && /^\d{17,20}$/.test(value.trim());
    },
    isHexColor(value) {
        return typeof value === 'string' && /^#?[0-9a-fA-F]{6}$/.test(value.trim());
    },
    sanitizeText(value, maxLen = 1000) {
        return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
    },
    isSafeRegex(pattern) {
        if (typeof pattern !== 'string' || pattern.length === 0 || pattern.length > 120) return false;
        // Reject common catastrophic backtracking patterns like (a+)+
        if (/(\+|\*)\s*\)\s*(\+|\*|\{\d+,)/.test(pattern)) return false;
        try {
            new RegExp(pattern, 'i');
            return true;
        } catch {
            return false;
        }
    },
    assertTimezone(tz) {
        try {
            Intl.DateTimeFormat(undefined, { timeZone: tz });
            return tz;
        } catch {
            throw new SuiteError(`Invalid IANA timezone: "${tz}"`, { code: 'INVALID_TZ', statusCode: 400 });
        }
    },
};

const rateLimiter = new SlidingWindowRateLimiter();

module.exports = { SlidingWindowRateLimiter, rateLimiter, withRateLimitRetry, validators };
