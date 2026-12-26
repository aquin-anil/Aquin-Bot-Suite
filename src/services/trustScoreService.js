/**
 * Security, Trust Score, Smart AutoMod, Case Timelines & Backup Diff Engine
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { BRANDING } = require('../core/branding');
const { healthMonitor } = require('../core/health');

const SCAM_LINK_PATTERNS = [
    /discord[-_.]?nitro[-_.]?(?:free|gift|airdrop)/i,
    /steam[-_.]?(?:gift|community)[-_.]?(?:ru|xyz|top|click)/i,
    /free[-_.]?(?:robux|crypto|airdrop)/i,
    /bit\.ly|tinyurl\.com|is\.gd|shorturl\.at/i,
];

function computeTrustScore({
    accountAgeDays = 0,
    hasCustomAvatar = false,
    hasMfa = false,
    verifiedEmail = true,
    modWarnings = 0,
    modBans = 0,
    messagesSent = 0,
}) {
    let score = 50;
    if (accountAgeDays >= 365) score += 20;
    else if (accountAgeDays >= 90) score += 12;
    else if (accountAgeDays >= 30) score += 5;
    else if (accountAgeDays < 7) score -= 25;
    else score -= 10;

    if (hasCustomAvatar) score += 10;
    if (hasMfa) score += 10;
    if (verifiedEmail) score += 5;
    if (messagesSent >= 100) score += 10;

    score -= modWarnings * 8;
    score -= modBans * 25;
    score = Math.max(0, Math.min(100, score));

    const tier = score >= 75 ? 'trusted' : score >= 45 ? 'standard' : 'restricted';
    const actions = tier === 'restricted'
        ? ['hold_external_links', 'require_verification_captcha', 'queue_first_media']
        : tier === 'standard'
            ? ['warn_on_shortlinks']
            : ['full_access'];

    return { score, tier, recommendedActions: actions };
}

function triageMessage({ content = '', authorTrustScore = 50, authorDisplayName = '', guildOwnerName = '' }) {
    const flags = [];
    const text = String(content);

    for (const pat of SCAM_LINK_PATTERNS) {
        if (pat.test(text)) {
            flags.push({ type: 'suspicious_or_redirect_link', severity: 'high' });
            break;
        }
    }

    if (guildOwnerName && authorDisplayName &&
        authorDisplayName.toLowerCase() === guildOwnerName.toLowerCase()) {
        flags.push({ type: 'owner_impersonation_signal', severity: 'high' });
    }

    if (/(https?:\/\/[^\s]+)/i.test(text) && authorTrustScore < 40) {
        flags.push({ type: 'low_trust_external_link', severity: 'medium' });
    }

    const decision = flags.some((f) => f.severity === 'high')
        ? 'quarantine_for_staff_review'
        : flags.length > 0
            ? 'hold_and_warn'
            : 'allow';

    if (decision !== 'allow') healthMonitor.increment('automodActions');

    return {
        decision,
        flags,
        staffButtons: decision === 'allow' ? [] : ['Approve', 'Ban', 'Quarantine'],
    };
}

function buildCaseEvidencePack({ guildId, userId, username, trust, modLogs = [] }) {
    const timeline = modLogs
        .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
        .map((log, idx) => ({
            step: idx + 1,
            action: log.action || 'NOTE',
            reason: log.reason || 'No reason provided',
            moderatorId: log.moderatorId || null,
            timestamp: log.createdAt || new Date().toISOString(),
        }));

    const json = {
        ...BRANDING.exportMetadata('user_case_evidence_pack'),
        guildId,
        subject: { userId, username },
        trust,
        totalCases: timeline.length,
        timeline,
    };

    const markdownLines = [
        `# Case Evidence Pack — ${username || userId}`,
        `> ${BRANDING.attribution}`,
        '',
        `- **Guild ID:** \`${guildId}\``,
        `- **User ID:** \`${userId}\``,
        `- **Trust Score:** **${trust.score}/100** (${trust.tier})`,
        `- **Total Recorded Cases:** ${timeline.length}`,
        '',
        '## Chronological Timeline',
        ...(timeline.length
            ? timeline.map((e) => `${e.step}. **[${e.action}]** (${e.timestamp}) — ${e.reason} *(Mod: \`${e.moderatorId || 'system'}\`)*`)
            : ['_No moderation events recorded._']),
    ];

    return { json, markdown: markdownLines.join('\n') };
}

function diffGuildConfigBackup(currentConfig = {}, backupConfig = {}) {
    const keys = new Set([...Object.keys(currentConfig), ...Object.keys(backupConfig)]);
    const changes = [];
    for (const key of keys) {
        const before = JSON.stringify(currentConfig[key]);
        const after = JSON.stringify(backupConfig[key]);
        if (before !== after) {
            changes.push({ key, before: currentConfig[key], after: backupConfig[key] });
        }
    }
    return {
        ...BRANDING.exportMetadata('config_backup_dry_run_diff'),
        totalChanges: changes.length,
        changes,
    };
}

module.exports = {
    computeTrustScore,
    triageMessage,
    buildCaseEvidencePack,
    diffGuildConfigBackup,
};
