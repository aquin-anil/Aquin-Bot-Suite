/**
 * Aquin Bot Suite Console & File Logger
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const fs = require('fs');
const path = require('path');
const { BRANDING } = require('../core/branding');
const { redactSecrets } = require('../core/errors');

function rgb(r, g, b) {
    return (t) => `\x1b[38;2;${r};${g};${b}m${t}\x1b[0m`;
}

function badge(br, bg, bb, fr, fg, fb) {
    return (label) => `\x1b[48;2;${br};${bg};${bb}m\x1b[38;2;${fr};${fg};${fb}m ${label} \x1b[0m`;
}

const p = {
    time: rgb(80, 92, 115),
    msg: rgb(205, 213, 228),
    dim: rgb(65, 75, 95),
    muted: rgb(120, 132, 155),
    white: rgb(236, 239, 244),
    b1: rgb(88, 101, 242),
    b2: rgb(110, 125, 245),
    b3: rgb(138, 118, 232),
    b4: rgb(168, 110, 218),
    b5: rgb(198, 102, 200),
};

const badges = {
    LOAD: badge(45, 70, 155, 180, 205, 255),
    OK: badge(15, 120, 90, 180, 255, 220),
    ERR: badge(155, 38, 38, 255, 205, 205),
    INFO: badge(60, 65, 100, 190, 200, 235),
    WARN: badge(145, 95, 0, 255, 228, 170),
};

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'bot.log');

if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

function writeLog(level, message) {
    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const safeMessage = redactSecrets(message);
    try {
        fs.appendFileSync(LOG_FILE, `[${ts}] [${level}] ${safeMessage}\n`, 'utf8');
    } catch {
        // Non-fatal file logging failure
    }
}

function now() {
    return new Date().toLocaleTimeString('en-GB', { hour12: false });
}

function emit(badgeFn, label, message) {
    const safeMessage = redactSecrets(message);
    writeLog(label, safeMessage);
    process.stdout.write(`  ${p.time(now())}  ${badgeFn(label)}  ${p.msg(safeMessage)}\n`);
}

function printHeader() {
    const rule = p.dim('─'.repeat(70));
    const dot = p.dim('▸');
    const title =
        p.b1('A') + p.b2('Q') + p.b3('U') + p.b4('I') + p.b5('N') +
        '  ' + p.white('BOT SUITE') + '  ' + p.muted(`v${BRANDING.version}`);

    const lines = [
        '',
        `  ${rule}`,
        `   ${title}`,
        `   ${p.muted('Flagship All-In-One Discord Bot Suite • Ticket AI • Security • RPG')}`,
        `  ${rule}`,
        `   ${dot}  ${p.muted(`Owner: ${BRANDING.owner}`)}   ${dot}  ${p.muted(`Portfolio: ${BRANDING.portfolioUrl}`)}`,
        `   ${dot}  ${p.muted(BRANDING.attribution)}`,
        `  ${rule}`,
        '',
    ];

    for (const line of lines) process.stdout.write(line + '\n');
}

function printLoading(message) {
    emit(badges.LOAD, 'LOAD', message);
}

function printSuccess(message) {
    emit(badges.OK, 'OK  ', message);
}

function printError(message) {
    emit(badges.ERR, 'ERR ', message);
}

function printInfo(message) {
    emit(badges.INFO, 'INFO', message);
}

function printWarn(message) {
    emit(badges.WARN, 'WARN', message);
}

function printSystemReady() {
    const rule = p.dim('┄'.repeat(70));
    process.stdout.write('\n');
    process.stdout.write(`  ${rule}\n`);
    process.stdout.write(
        `  ${p.b1('◈')}  ${p.white('System online')}  ${p.dim('·')}  ${p.muted(`${BRANDING.suiteName} v${BRANDING.version} operational`)}\n`
    );
    process.stdout.write(`  ${p.b2('◈')}  ${p.muted(BRANDING.attribution)}\n`);
    process.stdout.write(`  ${rule}\n\n`);
}

const colors = {
    PURPLE: '\x1b[38;2;170;115;210m',
    YELLOW: '\x1b[38;2;250;200;80m',
    RESET: '\x1b[0m',
};

module.exports = {
    colors,
    printHeader,
    printLoading,
    printSuccess,
    printError,
    printInfo,
    printWarn,
    printSystemReady,
};