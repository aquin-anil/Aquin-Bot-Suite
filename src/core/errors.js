/**
 * Structured Error Handling, Error IDs & Secret Redaction Utilities
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const crypto = require('crypto');

const SECRET_PATTERNS = [
    /(?:DISCORD_?TOKEN|BOT_?TOKEN|TOKEN)["']?\s*[:=]\s*["']?[A-Za-z0-9._-]{20,}/gi,
    /(?:postgres(?:ql)?|mongodb(?:\+srv)?|mysql|redis):\/\/[^\s"'`]+/gi,
    /\bgsk_[A-Za-z0-9_-]{20,}/g,
    /\bsk-(?:or-v1-|proj-)?[A-Za-z0-9_-]{20,}/g,
    /\bAIza[0-9A-Za-z_-]{30,}/g,
    /\bhf_[A-Za-z0-9]{20,}/g,
    /Bearer\s+[A-Za-z0-9._-]{20,}/gi,
    /\b[MN][A-Za-z\d]{23,27}\.[\w-]{6}\.[\w-]{27,38}\b/g,
];

function generateErrorId(prefix = 'AQN') {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `${prefix}-${ts}-${rand}`;
}

function redactSecrets(input, extraSecrets = []) {
    let output = typeof input === 'string' ? input : String(input ?? '');
    for (const secret of extraSecrets) {
        if (secret && typeof secret === 'string' && secret.length >= 6) {
            output = output.split(secret).join('[REDACTED_SECRET]');
        }
    }
    for (const pattern of SECRET_PATTERNS) {
        output = output.replace(pattern, '[REDACTED_SECRET]');
    }
    return output;
}

function truncateOutput(text, maxLength = 1800) {
    const str = String(text ?? '');
    if (str.length <= maxLength) return str;
    return `${str.slice(0, maxLength)}\n… [truncated ${str.length - maxLength} chars]`;
}

class SuiteError extends Error {
    constructor(message, { code = 'SUITE_ERROR', statusCode = 500, cause = null, context = {} } = {}) {
        super(message);
        this.name = 'SuiteError';
        this.code = code;
        this.statusCode = statusCode;
        this.errorId = generateErrorId(code.slice(0, 3).toUpperCase() || 'AQN');
        this.cause = cause;
        this.context = context;
        this.timestamp = new Date().toISOString();
    }

    toSafeJSON() {
        return {
            errorId: this.errorId,
            code: this.code,
            message: redactSecrets(this.message),
            timestamp: this.timestamp,
        };
    }
}

function formatUserError(error, fallbackMessage = 'Something went wrong while processing your request.') {
    const errorId = error?.errorId || generateErrorId('ERR');
    const safeMsg = redactSecrets(error?.userMessage || fallbackMessage);
    return {
        errorId,
        text: `${safeMsg}\n-# Error ID: \`${errorId}\` • Please share this ID with staff if the issue persists.`,
    };
}

/**
 * Strict owner-only guard for eval/debug commands.
 */
function assertOwnerOnly(userId, ownerIds) {
    const allowed = Array.isArray(ownerIds) ? ownerIds : [ownerIds].filter(Boolean);
    if (!userId || !allowed.includes(String(userId))) {
        throw new SuiteError('This command is restricted exclusively to the bot owner.', {
            code: 'OWNER_ONLY',
            statusCode: 403,
        });
    }
    return true;
}

module.exports = {
    generateErrorId,
    redactSecrets,
    truncateOutput,
    SuiteError,
    formatUserError,
    assertOwnerOnly,
};
