/**
 * /economy — Daily/Streak Rewards, RPG Profile & Server Pet/Village Feed
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { communityEconomyService } = require('../../services/communityService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('economy')
        .setDescription('RPG economy, daily streaks, and Server Pet/Village leveling')
        .addSubcommand((sub) => sub.setName('daily').setDescription('Claim your daily coins & streak bonus'))
        .addSubcommand((sub) => sub.setName('profile').setDescription('View your coins, XP, level, and Battle Pass tier'))
        .addSubcommand((sub) => sub.setName('feed').setDescription('Feed the server village pet to earn XP')),

    name: 'economy',
    aliases: ['eco', 'daily', 'village'],
    category: 'fun',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const guildId = interactionOrMessage.guildId || 'global';
        const userId = isSlash ? interactionOrMessage.user.id : interactionOrMessage.author.id;
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'profile');

        if (sub === 'daily') {
            const res = communityEconomyService.claimDaily(guildId, userId);
            const card = buildBrandedCard({
                title: res.claimed ? 'Daily Reward Claimed!' : 'Daily Already Claimed',
                accentColor: res.claimed ? BRANDING.successColor : BRANDING.warningColor,
                body: res.claimed
                    ? `You earned **${res.reward} coins** (+40 XP)!\n**Streak:** ${res.streak} day(s) · **Balance:** ${res.balance} coins · **Level:** ${res.level}`
                    : `Come back <t:${res.nextAt}:R> to claim your next daily reward.`,
            });
            return interactionOrMessage.reply(v2Payload(card));
        }

        if (sub === 'feed') {
            const village = communityEconomyService.feedGuildPet(guildId, 25);
            const card = buildBrandedCard({
                title: `${village.name} — Pet Fed!`,
                accentColor: BRANDING.successColor,
                body: `**Level:** ${village.level} · **XP:** ${village.xp}/${village.level * 200}\n**Mood:** ${village.petMood} · **Hunger:** ${village.petHunger}%`,
            });
            return interactionOrMessage.reply(v2Payload(card));
        }

        const profile = communityEconomyService.getProfile(guildId, userId);
        const card = buildBrandedCard({
            title: 'RPG Economy Profile',
            accentColor: BRANDING.accentColor,
            body: [
                `**Coins:** ${profile.coins} · **Bank:** ${profile.bank}`,
                `**Level:** ${profile.level} · **XP:** ${profile.xp}/${profile.level * 150}`,
                `**Daily Streak:** ${profile.streak} day(s)`,
                `**Battle Pass Tier:** #${profile.battlePassTier}`,
            ].join('\n'),
        });
        return interactionOrMessage.reply(v2Payload(card));
    },
};
