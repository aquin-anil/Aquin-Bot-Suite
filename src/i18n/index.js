/**
 * Multi-Language i18n Engine (English, Malayalam, Hindi)
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { BRANDING } = require('../core/branding');

const LOCALES = {
    en: {
        langName: 'English',
        welcomeTitle: `Welcome to ${BRANDING.suiteName}`,
        aboutTitle: `About ${BRANDING.suiteName}`,
        aboutBody: `Flagship All-In-One Discord Bot Suite owned exclusively by **${BRANDING.owner}**.\n\n**Version:** v${BRANDING.version}\n**Portfolio:** ${BRANDING.portfolioUrl}\n**License:** ${BRANDING.licenseName}`,
        ownerOnly: 'This command is restricted exclusively to the bot owner.',
        errorGeneric: 'Something went wrong while running this command.',
        ticketCreated: 'Your support ticket has been created. Our AI Support Specialist is reviewing your question.',
        ticketEscalated: 'Escalating this ticket to human staff with a full AI briefing card.',
        ticketCloseOffer: 'It looks like your issue may be resolved. Click **Close & Save Transcript** whenever you are ready.',
        focusStarted: 'Focus session started. Stay locked in!',
        healthTitle: 'System & Shard Telemetry',
    },
    ml: {
        langName: 'മലയാളം (Malayalam)',
        welcomeTitle: `${BRANDING.suiteName}-ലേക്ക് സ്വാഗതം`,
        aboutTitle: `${BRANDING.suiteName} - വിവരങ്ങൾ`,
        aboutBody: `**${BRANDING.owner}**-ന്റെ ഉടമസ്ഥതയിലുള്ള ഓൾ-ഇൻ-വൺ ഡിസ്കോർഡ് ബോട്ട് സ്യൂട്ട്.\n\n**പതിപ്പ്:** v${BRANDING.version}\n**പോർട്ട്ഫോളിയോ:** ${BRANDING.portfolioUrl}\n**ലൈസൻസ്:** ${BRANDING.licenseName}`,
        ownerOnly: 'ഈ കമാൻഡ് ബോട്ട് ഉടമയ്ക്ക് മാത്രം ഉപയോഗിക്കാൻ അനുവദിച്ചതാണ്.',
        errorGeneric: 'ഈ കമാൻഡ് പ്രവർത്തിപ്പിക്കുന്നതിനിടയിൽ ഒരു പിശക് സംഭവിച്ചു.',
        ticketCreated: 'നിങ്ങളുടെ സപ്പോർട്ട് ടിക്കറ്റ് സൃഷ്ടിച്ചു. AI സപ്പോർട്ട് അസിസ്റ്റന്റ് നിങ്ങളുടെ ചോദ്യം പരിശോധിക്കുകയാണ്.',
        ticketEscalated: 'പൂർണ്ണമായ AI ബ്രീഫിംഗ് കാർഡിനൊപ്പം ഈ ടിക്കറ്റ് സ്റ്റാഫിന് കൈമാറുന്നു.',
        ticketCloseOffer: 'നിങ്ങളുടെ പ്രശ്നം പരിഹരിക്കപ്പെട്ടതായി തോന്നുന്നു. തയ്യാറാകുമ്പോൾ **Close & Save Transcript** ക്ലിക്ക് ചെയ്യുക.',
        focusStarted: 'ഫോക്കസ് സെഷൻ ആരംഭിച്ചു. ശ്രദ്ധയോടെ തുടരുക!',
        healthTitle: 'സിസ്റ്റം & ഷാർഡ് ടെലിമെട്രി',
    },
    hi: {
        langName: 'हिन्दी (Hindi)',
        welcomeTitle: `${BRANDING.suiteName} में आपका स्वागत है`,
        aboutTitle: `${BRANDING.suiteName} के बारे में`,
        aboutBody: `**${BRANDING.owner}** के स्वामित्व वाला ऑल-इन-वन डिस्कॉर्ड बॉट सूट।\n\n**संस्करण:** v${BRANDING.version}\n**पोर्टफोलियो:** ${BRANDING.portfolioUrl}\n**लाइसेंस:** ${BRANDING.licenseName}`,
        ownerOnly: 'यह कमांड केवल बॉट मालिक के लिए प्रतिबंधित है।',
        errorGeneric: 'इस कमांड को चलाते समय कुछ गलत हो गया।',
        ticketCreated: 'आपका सपोर्ट टिकट बना दिया गया है। AI सपोर्ट विशेषज्ञ आपके प्रश्न की समीक्षा कर रहा है।',
        ticketEscalated: 'पूर्ण AI ब्रीफिंग कार्ड के साथ यह टिकट मानव स्टाफ को भेजा जा रहा है।',
        ticketCloseOffer: 'ऐसा लगता है कि आपकी समस्या हल हो गई है। तैयार होने पर **Close & Save Transcript** पर क्लिक करें।',
        focusStarted: 'फ़ोकस सत्र शुरू हो गया है। ध्यान केंद्रित रखें!',
        healthTitle: 'सिस्टम और शार्ड टेलीमेट्री',
    },
};

const guildLocales = new Map();

function setGuildLocale(guildId, locale) {
    if (!LOCALES[locale]) return false;
    guildLocales.set(String(guildId), locale);
    return true;
}

function getGuildLocale(guildId, fallback = 'en') {
    return guildLocales.get(String(guildId)) || (LOCALES[fallback] ? fallback : 'en');
}

function t(key, locale = 'en', vars = {}) {
    const pack = LOCALES[locale] || LOCALES.en;
    let text = pack[key] || LOCALES.en[key] || key;
    for (const [k, v] of Object.entries(vars)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
    return text;
}

function listLocales() {
    return Object.entries(LOCALES).map(([code, pack]) => ({
        code,
        name: pack.langName,
    }));
}

module.exports = { LOCALES, setGuildLocale, getGuildLocale, t, listLocales };
