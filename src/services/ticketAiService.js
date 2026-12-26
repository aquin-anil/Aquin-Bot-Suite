/**
 * Enterprise Ticket AI Desk Service
 * Knowledge base, auto-deflection, staff-trained learning (/learn, /train-faq),
 * smart escalation briefing cards, SLA/priority tracking, working hours,
 * auto-mute AI on human staff reply, auto-close detection, summarizer, and 1-5 ratings.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { BRANDING } = require('../core/branding');
const { healthMonitor } = require('../core/health');
const { aiRouter } = require('./aiRouter');

const PRIORITY_LEVELS = Object.freeze({
    low: { label: 'Low', emoji: '🟢', slaMinutes: 240, color: 0x2ECC71 },
    medium: { label: 'Medium', emoji: '🟡', slaMinutes: 120, color: 0xF1C40F },
    high: { label: 'High', emoji: '🟠', slaMinutes: 45, color: 0xE67E22 },
    urgent: { label: 'Urgent', emoji: '🔴', slaMinutes: 15, color: 0xE74C3C },
});

const RESOLUTION_REGEX = /\b(thanks|thank you|thx|solved|fixed|works now|that worked|resolved|all good|appreciate it)\b/i;

class TicketAiService {
    constructor() {
        this.knowledgeBase = new Map(); // guildId -> Array<{ id, question, answer, tags, status, addedBy, createdAt }>
        this.mutedChannels = new Set(); // channelId -> AI muted after human staff replied
        this.ratings = new Map();       // guildId -> Array<{ ticketId, staffId, userId, stars, feedback, at }>
        this.workingHours = new Map();  // guildId -> { startHour, endHour, tzOffsetMinutes, awayMessage }
        this.ticketMeta = new Map();    // channelId -> { priority, slaDueAt, lastActivityAt, aiAttempts, escalated }
    }

    addKnowledgeEntry(guildId, { question, answer, tags = [], addedBy = 'staff', reviewFirst = false }) {
        const gId = String(guildId);
        const list = this.knowledgeBase.get(gId) || [];
        const entry = {
            id: `KB-${Date.now().toString(36).toUpperCase()}-${list.length + 1}`,
            question: String(question).trim(),
            answer: String(answer).trim(),
            tags: Array.isArray(tags) ? tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean) : [],
            status: reviewFirst ? 'pending_review' : 'approved',
            addedBy: String(addedBy),
            createdAt: new Date().toISOString(),
        };
        list.push(entry);
        this.knowledgeBase.set(gId, list);
        return entry;
    }

    approveKnowledgeEntry(guildId, entryId) {
        const list = this.knowledgeBase.get(String(guildId)) || [];
        const item = list.find((e) => e.id === entryId);
        if (!item) return null;
        item.status = 'approved';
        return item;
    }

    getKnowledgeBase(guildId, { includePending = false } = {}) {
        const list = this.knowledgeBase.get(String(guildId)) || [];
        return includePending ? list : list.filter((e) => e.status === 'approved');
    }

    findRelevantKnowledge(guildId, query, limit = 3) {
        const entries = this.getKnowledgeBase(guildId);
        const words = String(query || '').toLowerCase().split(/\W+/).filter((w) => w.length > 2);
        if (!words.length || !entries.length) return [];

        return entries
            .map((entry) => {
                const hay = `${entry.question} ${entry.answer} ${entry.tags.join(' ')}`.toLowerCase();
                let score = 0;
                for (const w of words) {
                    if (hay.includes(w)) score += 1;
                }
                return { entry, score };
            })
            .filter((r) => r.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)
            .map((r) => r.entry);
    }

    setWorkingHours(guildId, { startHour = 9, endHour = 21, tzOffsetMinutes = 330, awayMessage = null }) {
        this.workingHours.set(String(guildId), {
            startHour,
            endHour,
            tzOffsetMinutes,
            awayMessage: awayMessage || 'Our staff is currently outside working hours, but our AI Support Specialist is here to help right away.',
        });
    }

    isWithinWorkingHours(guildId) {
        const cfg = this.workingHours.get(String(guildId));
        if (!cfg) return { open: true, message: null };
        const now = new Date(Date.now() + cfg.tzOffsetMinutes * 60000);
        const hour = now.getUTCHours();
        const open = hour >= cfg.startHour && hour < cfg.endHour;
        return { open, message: open ? null : cfg.awayMessage };
    }

    initTicketMeta(channelId, priority = 'medium') {
        const level = PRIORITY_LEVELS[priority] || PRIORITY_LEVELS.medium;
        const meta = {
            priority: priority in PRIORITY_LEVELS ? priority : 'medium',
            slaDueAt: Date.now() + level.slaMinutes * 60 * 1000,
            lastActivityAt: Date.now(),
            aiAttempts: [],
            escalated: false,
        };
        this.ticketMeta.set(String(channelId), meta);
        healthMonitor.increment('ticketsCreated');
        return meta;
    }

    setPriority(channelId, priority) {
        const key = String(priority).toLowerCase();
        if (!PRIORITY_LEVELS[key]) return null;
        const meta = this.ticketMeta.get(String(channelId)) || this.initTicketMeta(channelId, key);
        meta.priority = key;
        meta.slaDueAt = Date.now() + PRIORITY_LEVELS[key].slaMinutes * 60 * 1000;
        return { meta, level: PRIORITY_LEVELS[key] };
    }

    markStaffReplied(channelId) {
        this.mutedChannels.add(String(channelId));
        const meta = this.ticketMeta.get(String(channelId));
        if (meta) meta.lastActivityAt = Date.now();
    }

    isAiMuted(channelId) {
        return this.mutedChannels.has(String(channelId));
    }

    detectResolutionIntent(messageText) {
        return RESOLUTION_REGEX.test(String(messageText || ''));
    }

    async generateFirstReply({ guildId, channelId, userQuestion }) {
        if (this.isAiMuted(channelId)) {
            return { skipped: true, reason: 'human_staff_active' };
        }

        const kbMatches = this.findRelevantKnowledge(guildId, userQuestion, 3);
        const kbContext = kbMatches.length
            ? kbMatches.map((k, i) => `[${i + 1}] Q: ${k.question}\nA: ${k.answer}`).join('\n\n')
            : 'No matching KB entries found.';

        const hours = this.isWithinWorkingHours(guildId);

        try {
            const response = await aiRouter.complete({
                guildId,
                channelId,
                systemPrompt: `${require('../config').AI_PROMPTS.TICKET_SUPPORT_PROMPT}\n\nServer Knowledge Base:\n${kbContext}`,
                userMessage: userQuestion,
                maxTokens: 600,
                temperature: 0.35,
            });

            const meta = this.ticketMeta.get(String(channelId));
            if (meta) meta.aiAttempts.push(response.content.slice(0, 240));
            if (kbMatches.length > 0) healthMonitor.increment('ticketsDeflected');

            return {
                skipped: false,
                confident: kbMatches.length > 0,
                reply: response.content,
                provider: response.provider,
                kbMatches,
                outsideHoursNote: hours.open ? null : hours.message,
            };
        } catch (err) {
            return {
                skipped: false,
                confident: false,
                reply: kbMatches[0]?.answer || 'A staff member will review your ticket shortly. Click **Talk to Staff** to escalate immediately.',
                provider: kbMatches.length ? 'knowledge_base_fallback' : 'manual_fallback',
                kbMatches,
                outsideHoursNote: hours.open ? null : hours.message,
                error: err.message,
            };
        }
    }

    buildEscalationBriefing({ channelId, userId, issueSummary, suggestedNextStep = null }) {
        const meta = this.ticketMeta.get(String(channelId)) || this.initTicketMeta(channelId, 'medium');
        meta.escalated = true;
        const level = PRIORITY_LEVELS[meta.priority] || PRIORITY_LEVELS.medium;
        const tried = meta.aiAttempts.length
            ? meta.aiAttempts.map((a, i) => `${i + 1}. ${a}`).join('\n')
            : 'No automated replies were attempted yet.';

        return {
            title: `${level.emoji} Staff Escalation Briefing`,
            accentColor: level.color,
            body: [
                `**Requester:** <@${userId}>`,
                `**Priority:** ${level.emoji} ${level.label} (SLA due <t:${Math.floor(meta.slaDueAt / 1000)}:R>)`,
                `**Issue Summary:** ${issueSummary || 'User requested human staff assistance.'}`,
                `**What AI Already Tried:**\n${tried}`,
                `**Suggested Next Step:** ${suggestedNextStep || 'Review the user message, verify account/permissions, and take ownership with Claim.'}`,
            ].join('\n\n'),
        };
    }

    async summarizeTicket(messages = [], guildId = null) {
        if (!messages.length) return 'No messages recorded in this ticket.';
        const transcript = messages
            .slice(-30)
            .map((m) => `${m.author}: ${m.content}`)
            .join('\n');

        try {
            const res = await aiRouter.complete({
                guildId,
                systemPrompt: 'Summarize this Discord support ticket in 2-4 crisp bullet points: Issue, Key Actions Taken, Final Resolution/Status.',
                userMessage: transcript,
                maxTokens: 250,
                temperature: 0.2,
                useMemory: false,
            });
            return res.content;
        } catch {
            return `Ticket contained ${messages.length} message(s). Summary generated offline by ${BRANDING.suiteName}.`;
        }
    }

    recordRating({ guildId, ticketId, staffId, userId, stars, feedback = '' }) {
        const clamped = Math.min(5, Math.max(1, Number(stars) || 5));
        const gId = String(guildId);
        const list = this.ratings.get(gId) || [];
        const entry = {
            ticketId: String(ticketId),
            staffId: staffId ? String(staffId) : null,
            userId: String(userId),
            stars: clamped,
            feedback: String(feedback || '').slice(0, 500),
            at: new Date().toISOString(),
        };
        list.push(entry);
        this.ratings.set(gId, list);
        return entry;
    }

    getAverageRating(guildId) {
        const list = this.ratings.get(String(guildId)) || [];
        if (!list.length) return { count: 0, average: 0 };
        const sum = list.reduce((acc, r) => acc + r.stars, 0);
        return { count: list.length, average: +(sum / list.length).toFixed(2) };
    }
}

const ticketAiService = new TicketAiService();

module.exports = { TicketAiService, ticketAiService, PRIORITY_LEVELS };
