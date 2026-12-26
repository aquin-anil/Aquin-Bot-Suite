/**
 * Advanced Channel Management Service
 * Media-only / image-only / link-only / Q&A rule evaluators, inactivity alerts,
 * message analytics, and usage leaderboard.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const VALID_MODES = new Set(['normal', 'media-only', 'image-only', 'link-only', 'qa-only', 'read-only']);

class ChannelService {
    constructor() {
        this.rules = new Map();    // channelId -> mode
        this.activity = new Map(); // `${guildId}:${channelId}` -> { count, lastMessageAt }
    }

    setChannelMode(channelId, mode) {
        const m = String(mode || 'normal').toLowerCase();
        if (!VALID_MODES.has(m)) return null;
        this.rules.set(String(channelId), m);
        return m;
    }

    evaluateMessage(channelId, { content = '', attachments = [] } = {}) {
        const mode = this.rules.get(String(channelId)) || 'normal';
        if (mode === 'normal') return { allowed: true, mode };
        if (mode === 'read-only') return { allowed: false, mode, reason: 'This channel is configured as read-only.' };

        const hasImage = attachments.some((a) => String(a.contentType || a.name || '').match(/image|png|jpe?g|gif|webp/i));
        const hasMedia = attachments.length > 0 || /https?:\/\/[^\s]+\.(png|jpe?g|gif|webp|mp4|mov)/i.test(content);
        const hasLink = /https?:\/\/[^\s]+/i.test(content);

        if (mode === 'image-only' && !hasImage) return { allowed: false, mode, reason: 'Only image uploads are allowed in this channel.' };
        if (mode === 'media-only' && !hasMedia) return { allowed: false, mode, reason: 'Only media attachments/links are allowed here.' };
        if (mode === 'link-only' && !hasLink) return { allowed: false, mode, reason: 'Only messages containing a link are allowed here.' };
        if (mode === 'qa-only' && !String(content).includes('?')) return { allowed: false, mode, reason: 'Please post a question ending with `?` in this Q&A channel.' };
        return { allowed: true, mode };
    }

    recordActivity(guildId, channelId) {
        const key = `${guildId}:${channelId}`;
        const cur = this.activity.get(key) || { guildId: String(guildId), channelId: String(channelId), count: 0, lastMessageAt: 0 };
        cur.count += 1;
        cur.lastMessageAt = Date.now();
        this.activity.set(key, cur);
        return cur;
    }

    getLeaderboard(guildId, limit = 10) {
        return [...this.activity.values()]
            .filter((e) => e.guildId === String(guildId))
            .sort((a, b) => b.count - a.count)
            .slice(0, limit);
    }

    getInactiveChannels(guildId, inactiveDays = 14) {
        const cutoff = Date.now() - inactiveDays * 24 * 60 * 60 * 1000;
        return [...this.activity.values()].filter((e) => e.guildId === String(guildId) && e.lastMessageAt < cutoff);
    }
}

const channelService = new ChannelService();
module.exports = { ChannelService, channelService, VALID_MODES };
