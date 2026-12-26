/**
 * Gaming (Minecraft SMP Bridge), Creator/Builder Radar & Student Focus Mode Service
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const config = require('../config');
const { BRANDING } = require('../core/branding');

/** Fetches live Minecraft Java server status via mcstatus.io (no extra native deps) */
async function fetchMinecraftStatus(host = config.MINECRAFT.DEFAULT_HOST, port = config.MINECRAFT.DEFAULT_PORT) {
    if (!host) {
        return { online: false, error: 'MC_SERVER_HOST is not configured.' };
    }
    const addr = port && port !== 25565 ? `${host}:${port}` : host;
    try {
        const res = await fetch(`https://api.mcstatus.io/v2/status/java/${encodeURIComponent(addr)}`);
        if (!res.ok) return { online: false, error: `Status API HTTP ${res.status}` };
        const data = await res.json();
        return {
            online: Boolean(data.online),
            host: addr,
            version: data.version?.name_clean || 'Unknown',
            playersOnline: data.players?.online ?? 0,
            playersMax: data.players?.max ?? 0,
            motd: data.motd?.clean || '',
            samplePlayers: (data.players?.list || []).map((p) => p.name_clean).slice(0, 12),
        };
    } catch (err) {
        return { online: false, host: addr, error: err.message };
    }
}

/** Exports a Components V2 layout definition bridged to Aquin's portfolio studio */
function exportStudioTemplate({ title, body, accentColor = BRANDING.accentColor, buttons = [] }) {
    return {
        ...BRANDING.exportMetadata('components_v2_studio_template'),
        studioOrigin: BRANDING.portfolioUrl,
        schemaVersion: '2.0',
        payload: {
            flags: 'MessageFlags.IsComponentsV2',
            accentColor,
            title,
            body,
            buttons,
            footer: BRANDING.footerText,
        },
    };
}

/** In-memory Pomodoro & Focus session tracker */
const focusSessions = new Map();

function startFocusSession({ userId, guildId, topic = 'Deep Study', minutes = 25, breakMinutes = 5 }) {
    const endsAt = Date.now() + Math.max(5, Math.min(180, Number(minutes) || 25)) * 60 * 1000;
    const session = {
        userId: String(userId),
        guildId: String(guildId),
        topic: String(topic).slice(0, 80),
        minutes: Number(minutes) || 25,
        breakMinutes: Number(breakMinutes) || 5,
        startedAt: Date.now(),
        endsAt,
    };
    focusSessions.set(`${guildId}:${userId}`, session);
    return session;
}

const CHEATSHEETS = Object.freeze({
    math: '**Quadratic Formula:** $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$\n**Euler Identity:** $e^{i\\pi} + 1 = 0$\n**Pythagoras:** $a^2 + b^2 = c^2$',
    physics: '**Newton 2nd:** $F = ma$\n**Kinetic Energy:** $KE = \\frac{1}{2}mv^2$\n**Ohm Law:** $V = IR$\n**Relativity:** $E = mc^2$',
    cs: '**Binary Search:** $O(\\log n)$\n**Merge Sort:** $O(n \\log n)$\n**Hash Lookup:** $O(1)$ avg\n**REST Codes:** 200 OK · 401 Unauth · 403 Forbidden · 404 Not Found · 429 Rate Limit',
});

module.exports = {
    fetchMinecraftStatus,
    exportStudioTemplate,
    startFocusSession,
    focusSessions,
    CHEATSHEETS,
};
