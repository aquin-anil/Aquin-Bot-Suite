/**
 * Discord Components V2 UI Builder Kit
 * Enforces Discord component/text limits and centralized BRANDING attribution.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    SectionBuilder,
    ThumbnailBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    MessageFlags,
} = require('discord.js');
const { BRANDING } = require('../core/branding');

const DISCORD_LIMITS = Object.freeze({
    MAX_TEXT_DISPLAY: 3800,
    MAX_SELECT_OPTIONS: 25,
    MAX_BUTTONS_PER_ROW: 5,
    MAX_MODAL_FIELDS: 5,
});

function safeText(content, maxLen = DISCORD_LIMITS.MAX_TEXT_DISPLAY) {
    const str = String(content ?? '').trim();
    if (!str) return '\u200B';
    return str.length <= maxLen ? str : `${str.slice(0, maxLen - 3)}...`;
}

/**
 * Builds a branded Components V2 card container.
 */
function buildBrandedCard({
    title,
    body,
    accentColor = BRANDING.accentColor,
    thumbnailUrl = null,
    sections = [],
    actionRows = [],
    includeFooter = true,
}) {
    const container = new ContainerBuilder().setAccentColor(accentColor);

    if (thumbnailUrl && title) {
        const headerSection = new SectionBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(safeText(`## ${title}`))
            )
            .setThumbnailAccessory(new ThumbnailBuilder().setURL(thumbnailUrl));
        container.addSectionComponents(headerSection);
    } else if (title) {
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(safeText(`## ${title}`))
        );
    }

    if (body) {
        container.addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        );
        container.addTextDisplayComponents(new TextDisplayBuilder().setContent(safeText(body)));
    }

    for (const sec of sections) {
        container.addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        );
        const heading = sec.heading ? `### ${sec.heading}\n` : '';
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(safeText(`${heading}${sec.content || ''}`))
        );
    }

    for (const row of actionRows) {
        container.addActionRowComponents(row);
    }

    if (includeFooter) {
        container.addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
        );
        container.addTextDisplayComponents(new TextDisplayBuilder().setContent(BRANDING.v2Footer()));
    }

    return container;
}

/**
 * Builds a Components V2 payload ready for reply/edit/send.
 */
function v2Payload(containers, { ephemeral = false, allowedMentions = { parse: [] } } = {}) {
    const flags = ephemeral
        ? MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
        : MessageFlags.IsComponentsV2;
    return {
        components: Array.isArray(containers) ? containers : [containers],
        flags,
        allowedMentions,
    };
}

/**
 * Builds a button action row respecting Discord's 5-button-per-row limit.
 */
function buildButtonRow(buttons = []) {
    const row = new ActionRowBuilder();
    for (const btn of buttons.slice(0, DISCORD_LIMITS.MAX_BUTTONS_PER_ROW)) {
        const builder = new ButtonBuilder()
            .setLabel(String(btn.label || 'Action').slice(0, 80))
            .setStyle(btn.style ?? ButtonStyle.Secondary);
        if (btn.url) {
            builder.setURL(btn.url).setStyle(ButtonStyle.Link);
        } else {
            builder.setCustomId(String(btn.customId));
        }
        if (btn.emoji) builder.setEmoji(btn.emoji);
        if (btn.disabled) builder.setDisabled(true);
        row.addComponents(builder);
    }
    return row;
}

/**
 * Builds a select menu row respecting Discord's 25-option cap.
 */
function buildSelectRow({ customId, placeholder = 'Select an option…', options = [], minValues = 1, maxValues = 1 }) {
    const menu = new StringSelectMenuBuilder()
        .setCustomId(customId)
        .setPlaceholder(placeholder.slice(0, 150))
        .setMinValues(minValues)
        .setMaxValues(Math.min(maxValues, Math.max(1, options.length)));

    for (const opt of options.slice(0, DISCORD_LIMITS.MAX_SELECT_OPTIONS)) {
        const builder = new StringSelectMenuOptionBuilder()
            .setLabel(String(opt.label).slice(0, 100))
            .setValue(String(opt.value).slice(0, 100));
        if (opt.description) builder.setDescription(String(opt.description).slice(0, 100));
        if (opt.emoji) builder.setEmoji(opt.emoji);
        if (opt.default) builder.setDefault(true);
        menu.addOptions(builder);
    }

    return new ActionRowBuilder().addComponents(menu);
}

/**
 * Builds a modal with up to 5 text input fields.
 */
function buildModal({ customId, title, fields = [] }) {
    const modal = new ModalBuilder()
        .setCustomId(customId)
        .setTitle(String(title).slice(0, 45));

    for (const field of fields.slice(0, DISCORD_LIMITS.MAX_MODAL_FIELDS)) {
        const input = new TextInputBuilder()
            .setCustomId(field.customId)
            .setLabel(String(field.label).slice(0, 45))
            .setStyle(field.paragraph ? TextInputStyle.Paragraph : TextInputStyle.Short)
            .setRequired(field.required !== false);
        if (field.placeholder) input.setPlaceholder(String(field.placeholder).slice(0, 100));
        if (field.value) input.setValue(String(field.value));
        if (field.maxLength) input.setMaxLength(field.maxLength);
        modal.addComponents(new ActionRowBuilder().addComponents(input));
    }

    return modal;
}

module.exports = {
    DISCORD_LIMITS,
    safeText,
    buildBrandedCard,
    v2Payload,
    buildButtonRow,
    buildSelectRow,
    buildModal,
    ButtonStyle,
};
