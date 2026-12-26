/**
 * Advanced Automation & Trigger Workflow Service
 * Keyword, phrase, and ReDoS-safe regex triggers with cooldowns & execution history.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { validators } = require('../../core/rateLimiter');
const { SuiteError } = require('../../core/errors');

class AutomationService {
    constructor() {
        this.rules = new Map();       // guildId -> Array<rule>
        this.cooldowns = new Map();   // `${ruleId}:${channelId}` -> lastRunMs
        this.history = [];            // recent executions
    }

    addRule(guildId, { name, triggerType = 'keyword', triggerValue, responseText = '', reactionEmoji = null, createThread = false, cooldownSeconds = 5 }) {
        const type = String(triggerType).toLowerCase();
        if (!['keyword', 'phrase', 'regex'].includes(type)) {
            throw new SuiteError('triggerType must be keyword, phrase, or regex.', { code: 'INVALID_TRIGGER', statusCode: 400 });
        }
        if (type === 'regex' && !validators.isSafeRegex(triggerValue)) {
            throw new SuiteError('Unsafe or invalid regex pattern rejected.', { code: 'UNSAFE_REGEX', statusCode: 400 });
        }
        const gId = String(guildId);
        const list = this.rules.get(gId) || [];
        const rule = {
            id: `AUTO-${Date.now().toString(36).toUpperCase()}-${list.length + 1}`,
            name: validators.sanitizeText(name, 80) || `Rule ${list.length + 1}`,
            triggerType: type,
            triggerValue: String(triggerValue).slice(0, 120),
            responseText: validators.sanitizeText(responseText, 1800),
            reactionEmoji: reactionEmoji || null,
            createThread: Boolean(createThread),
            enabled: true,
            cooldownSeconds: Math.max(0, Number(cooldownSeconds) || 0),
            executionCount: 0,
        };
        list.push(rule);
        this.rules.set(gId, list);
        return rule;
    }

    listRules(guildId) {
        return this.rules.get(String(guildId)) || [];
    }

    removeRule(guildId, ruleId) {
        const gId = String(guildId);
        const list = this.rules.get(gId) || [];
        const next = list.filter((r) => r.id !== ruleId);
        this.rules.set(gId, next);
        return next.length < list.length;
    }

    evaluateMessage(guildId, messageText, channelId = 'global') {
        const text = String(messageText || '');
        const list = this.listRules(guildId).filter((r) => r.enabled);
        const matched = [];
        const now = Date.now();

        for (const rule of list) {
            const cdKey = `${rule.id}:${channelId}`;
            const last = this.cooldowns.get(cdKey) || 0;
            if (rule.cooldownSeconds > 0 && now - last < rule.cooldownSeconds * 1000) continue;

            let hit = false;
            if (rule.triggerType === 'keyword') {
                const escaped = rule.triggerValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                hit = new RegExp(`\\b${escaped}\\b`, 'i').test(text);
            } else if (rule.triggerType === 'phrase') {
                hit = text.toLowerCase().includes(rule.triggerValue.toLowerCase());
            } else if (rule.triggerType === 'regex') {
                try {
                    hit = new RegExp(rule.triggerValue, 'i').test(text);
                } catch {
                    hit = false;
                }
            }

            if (hit) {
                rule.executionCount += 1;
                this.cooldowns.set(cdKey, now);
                this.history.unshift({ ruleId: rule.id, guildId: String(guildId), channelId, at: new Date().toISOString() });
                if (this.history.length > 100) this.history.length = 100;
                matched.push(rule);
            }
        }
        return matched;
    }
}

const automationService = new AutomationService();
module.exports = { AutomationService, automationService };
