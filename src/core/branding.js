/**
 * Centralized Branding & Legal Attribution Configuration
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const BRANDING = Object.freeze({
    suiteName: 'Vexora',
    botName: 'Vexora',
    shortName: 'Vexora',
    version: '2.0.0',
    owner: 'Aquin Anil',
    ownerHandle: 'Aquin Anil',
    copyrightYear: 2026,
    portfolioUrl: 'https://v0-aquin.vercel.app',
    supportServer: process.env.SUPPORT_SERVER || '',
    licenseName: 'MIT License (see LICENSE; inherited notices in THIRD-PARTY-NOTICES.md)',
    attribution: 'Vexora • Created and maintained by Aquin Anil',
    footerText: 'Vexora • Created and maintained by Aquin Anil',
    statusActivity: '/help | Vexora',
    accentColor: 0x5865F2,
    successColor: 0x2ECC71,
    warningColor: 0xF1C40F,
    dangerColor: 0xE74C3C,
    infoColor: 0x3498DB,
    darkColor: 0x2B2D31,
    colors: Object.freeze({
        primary: '#5865F2',
        success: '#2ECC71',
        warning: '#F1C40F',
        danger: '#E74C3C',
        info: '#3498DB',
        dark: '#2B2D31',
    }),

    /** Returns formatted markdown subtext footer for Components V2 messages */
    v2Footer() {
        return `-# ${this.attribution}`;
    },

    /** Returns Discord embed footer object */
    embedFooter(iconURL) {
        const footer = { text: this.footerText };
        if (iconURL) footer.iconURL = iconURL;
        return footer;
    },

    /** Returns JSON metadata block for exported transcripts, case files, and backups */
    exportMetadata(type = 'export') {
        return {
            type,
            project: this.suiteName,
            version: this.version,
            maintainer: this.owner,
            portfolio: this.portfolioUrl,
            attribution: this.attribution,
            generatedAt: new Date().toISOString(),
        };
    },

    /** Returns HTML footer snippet for ticket transcripts and reports */
    htmlFooter() {
        return `<footer class="vexora-footer" style="margin-top:24px;padding:16px 20px;border-top:1px solid #3f4147;color:#949ba4;font-size:12px;text-align:center;">
  <strong>${this.suiteName}</strong> v${this.version} &mdash;
  Created and maintained by ${this.owner} |
  Portfolio: <a href="${this.portfolioUrl}" target="_blank" rel="noopener noreferrer" style="color:#00a8fc;text-decoration:none;">${this.portfolioUrl}</a>
</footer>`;
    },
});

module.exports = { BRANDING };
