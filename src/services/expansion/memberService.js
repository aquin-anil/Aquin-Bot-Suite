/**
 * Advanced Member Management Service
 * Profiles, activity/join/leave/nick/role history, timezones, notes, tags,
 * bookmarks, onboarding checklist, inactive detection, GDPR export & deletion.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { BRANDING } = require('../../core/branding');
const { validators } = require('../../core/rateLimiter');

class MemberService {
    constructor() {
        this.records = new Map(); // `${guildId}:${userId}` -> record
    }

    _key(guildId, userId) {
        return `${guildId}:${userId}`;
    }

    getOrCreate(guildId, userId) {
        const key = this._key(guildId, userId);
        if (!this.records.has(key)) {
            this.records.set(key, {
                guildId: String(guildId),
                userId: String(userId),
                timezone: 'UTC',
                locale: 'en',
                bio: '',
                verified: false,
                notes: [],
                tags: [],
                bookmarks: [],
                history: { joins: [], leaves: [], nicknames: [], roles: [] },
                onboarding: { rulesAccepted: false, introPosted: false, rolesSelected: false },
                lastActiveAt: Date.now(),
            });
        }
        return this.records.get(key);
    }

    addNote(guildId, userId, { text, authorId }) {
        const rec = this.getOrCreate(guildId, userId);
        const note = {
            id: `N-${Date.now().toString(36).toUpperCase()}`,
            text: validators.sanitizeText(text, 500),
            authorId: String(authorId),
            createdAt: new Date().toISOString(),
        };
        rec.notes.push(note);
        return note;
    }

    addTag(guildId, userId, tag) {
        const rec = this.getOrCreate(guildId, userId);
        const clean = validators.sanitizeText(tag, 32).toLowerCase();
        if (clean && !rec.tags.includes(clean)) rec.tags.push(clean);
        return rec.tags;
    }

    removeTag(guildId, userId, tag) {
        const rec = this.getOrCreate(guildId, userId);
        const clean = String(tag || '').toLowerCase();
        rec.tags = rec.tags.filter((t) => t !== clean);
        return rec.tags;
    }

    addBookmark(guildId, userId, { label, url }) {
        const rec = this.getOrCreate(guildId, userId);
        const entry = { label: validators.sanitizeText(label, 80), url: validators.sanitizeText(url, 300), at: new Date().toISOString() };
        rec.bookmarks.push(entry);
        return entry;
    }

    setTimezone(guildId, userId, tz) {
        validators.assertTimezone(tz);
        const rec = this.getOrCreate(guildId, userId);
        rec.timezone = tz;
        return tz;
    }

    recordEvent(guildId, userId, bucket, detail) {
        const rec = this.getOrCreate(guildId, userId);
        if (!rec.history[bucket]) rec.history[bucket] = [];
        rec.history[bucket].push({ detail: String(detail).slice(0, 200), at: new Date().toISOString() });
        if (rec.history[bucket].length > 50) rec.history[bucket].shift();
        rec.lastActiveAt = Date.now();
        return rec.history[bucket];
    }

    detectInactive(guildId, inactiveDays = 30) {
        const cutoff = Date.now() - inactiveDays * 24 * 60 * 60 * 1000;
        const result = [];
        for (const rec of this.records.values()) {
            if (rec.guildId === String(guildId) && rec.lastActiveAt < cutoff) {
                result.push({ userId: rec.userId, lastActiveAt: new Date(rec.lastActiveAt).toISOString() });
            }
        }
        return result;
    }

    searchDirectory(guildId, query) {
        const q = String(query || '').toLowerCase();
        const matches = [];
        for (const rec of this.records.values()) {
            if (rec.guildId !== String(guildId)) continue;
            const hit = rec.userId.includes(q)
                || rec.bio.toLowerCase().includes(q)
                || rec.tags.some((t) => t.includes(q));
            if (hit) matches.push({ userId: rec.userId, tags: rec.tags, timezone: rec.timezone, verified: rec.verified });
        }
        return matches;
    }

    exportUserData(guildId, userId) {
        const rec = this.getOrCreate(guildId, userId);
        return {
            ...BRANDING.exportMetadata('member_gdpr_data_export'),
            data: rec,
        };
    }

    deleteUserData(guildId, userId) {
        return this.records.delete(this._key(guildId, userId));
    }
}

const memberService = new MemberService();
module.exports = { MemberService, memberService };
