/**
 * Data, Analytics & Unique Server Health Scoring Service
 * Server Health Score, Engagement Score, Staff Performance, Onboarding Score,
 * Weekly Digest Generator & CSV Export.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { BRANDING } = require('../../core/branding');

function clampScore(n) {
    return Math.max(0, Math.min(100, Math.round(n)));
}

function computeServerHealthScore({
    activeMemberRatio = 0.5,
    ticketsResolvedRatio = 0.8,
    riskyRoleCount = 0,
    hasBackups = false,
    hasLogging = false,
}) {
    let score = 40;
    score += Math.min(25, activeMemberRatio * 30);
    score += Math.min(20, ticketsResolvedRatio * 20);
    if (hasBackups) score += 8;
    if (hasLogging) score += 7;
    score -= riskyRoleCount * 6;
    const finalScore = clampScore(score);
    const grade = finalScore >= 85 ? 'A' : finalScore >= 70 ? 'B' : finalScore >= 55 ? 'C' : 'D';
    return { score: finalScore, grade, recommendations: buildRecommendations({ riskyRoleCount, hasBackups, hasLogging, activeMemberRatio }) };
}

function buildRecommendations({ riskyRoleCount, hasBackups, hasLogging, activeMemberRatio }) {
    const recs = [];
    if (!hasBackups) recs.push('Run `/backup create` to store a verified server configuration snapshot.');
    if (!hasLogging) recs.push('Enable audit logging to improve moderation and security visibility.');
    if (riskyRoleCount > 0) recs.push(`Review ${riskyRoleCount} role(s) with high-risk permissions via \`/rolemgr analyze\`.`);
    if (activeMemberRatio < 0.35) recs.push('Launch a daily quest or trivia event to re-engage inactive members.');
    return recs;
}

function computeEngagementScore({ messagesPerDay = 0, voiceMinutesPerDay = 0, memberCount = 1 }) {
    const ratio = (messagesPerDay + voiceMinutesPerDay * 0.5) / Math.max(1, memberCount);
    return clampScore(ratio * 12);
}

function toCSV(rows = []) {
    if (!rows.length) return '';
    const headers = Object.keys(rows[0]);
    const escape = (v) => {
        const s = String(v ?? '').replace(/"/g, '""');
        return /[",\n]/.test(s) ? `"${s}"` : s;
    };
    return [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
}

function generateWeeklyDigest({ guildName, health, engagementScore, topChannels = [], notes = [] }) {
    return [
        `## Weekly Community Digest — ${guildName}`,
        `**Server Health Score:** \`${health.score}/100\` (Grade **${health.grade}**)`,
        `**Engagement Score:** \`${engagementScore}/100\``,
        topChannels.length
            ? `**Top Active Channels:** ${topChannels.map((c, i) => `${i + 1}. <#${c.channelId}> (${c.count})`).join(' · ')}`
            : '**Top Active Channels:** No channel activity recorded yet.',
        notes.length ? `**Highlights:** ${notes.join(' | ')}` : '',
        '',
        BRANDING.v2Footer(),
    ].filter(Boolean).join('\n');
}

module.exports = {
    computeServerHealthScore,
    computeEngagementScore,
    toCSV,
    generateWeeklyDigest,
};
