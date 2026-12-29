/**
 * Living Community, RPG Economy & Smart J2C Voice Director Service
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

class CommunityEconomyService {
    constructor() {
        this.wallets = new Map();     // `${guildId}:${userId}` -> { coins, bank, streak, lastDaily, xp, level, inventory }
        this.villages = new Map();    // guildId -> { name, level, xp, petMood, petHunger }
        this.auctions = new Map();    // auctionId -> { guildId, item, sellerId, highestBid, highestBidder, endsAt }
        this.quests = new Map();      // guildId -> Array<{ id, title, rewardCoins, rewardXp }>
        this.birthdays = new Map();   // `${guildId}:${userId}` -> { date: 'MM-DD', timezone }
    }

    _key(guildId, userId) {
        return `${guildId}:${userId}`;
    }

    getProfile(guildId, userId) {
        const key = this._key(guildId, userId);
        if (!this.wallets.has(key)) {
            this.wallets.set(key, {
                coins: 100,
                bank: 0,
                streak: 0,
                lastDaily: 0,
                xp: 0,
                level: 1,
                inventory: [],
                battlePassTier: 1,
            });
        }
        return this.wallets.get(key);
    }

    claimDaily(guildId, userId) {
        const profile = this.getProfile(guildId, userId);
        const now = Date.now();
        const cooldown = 20 * 60 * 60 * 1000;
        if (now - profile.lastDaily < cooldown) {
            const nextAt = Math.floor((profile.lastDaily + cooldown) / 1000);
            return { claimed: false, nextAt };
        }
        const continued = now - profile.lastDaily < 48 * 60 * 60 * 1000;
        profile.streak = continued ? profile.streak + 1 : 1;
        profile.lastDaily = now;
        const reward = 250 + Math.min(profile.streak * 25, 500);
        profile.coins += reward;
        profile.xp += 40;
        this._recalcLevel(profile);
        return { claimed: true, reward, streak: profile.streak, balance: profile.coins, level: profile.level };
    }

    addXp(guildId, userId, amount = 15, source = 'text') {
        const profile = this.getProfile(guildId, userId);
        const safeAmount = Number(amount);
        if (!Number.isFinite(safeAmount) || safeAmount <= 0) {
            throw new TypeError('XP amount must be a positive finite number.');
        }
        const mult = source === 'voice' ? 1.25 : 1;
        profile.xp += Math.round(safeAmount * mult);
        const leveledUp = this._recalcLevel(profile);
        return { xp: profile.xp, level: profile.level, leveledUp };
    }

    _recalcLevel(profile) {
        let leveledUp = false;
        while (profile.xp >= profile.level * 150) {
            profile.xp -= profile.level * 150;
            profile.level += 1;
            profile.battlePassTier = Math.floor(profile.level / 2) + 1;
            leveledUp = true;
        }
        return leveledUp;
    }

    feedGuildPet(guildId, xpGain = 25) {
        const gId = String(guildId);
        const v = this.villages.get(gId) || { name: 'Aquin Village', level: 1, xp: 0, petMood: 'Happy', petHunger: 80 };
        v.xp += xpGain;
        v.petHunger = Math.min(100, v.petHunger + 15);
        if (v.xp >= v.level * 200) {
            v.xp -= v.level * 200;
            v.level += 1;
            v.petMood = 'Ecstatic';
        }
        this.villages.set(gId, v);
        return v;
    }

    setBirthday(guildId, userId, mmDd, timezone = 'Asia/Kolkata') {
        this.birthdays.set(this._key(guildId, userId), { date: mmDd, timezone });
        return { userId, date: mmDd, timezone };
    }
}

const VOICE_PRESETS = Object.freeze({
    chill: { label: 'Chill / Lo-Fi', bitrate: 64000, userLimit: 10 },
    gaming: { label: 'Gaming Comms', bitrate: 96000, userLimit: 5 },
    studio: { label: 'Creator Studio (HD)', bitrate: 128000, userLimit: 8 },
    stage: { label: 'Stage / Townhall', bitrate: 96000, userLimit: 0 },
});

const communityEconomyService = new CommunityEconomyService();

module.exports = { CommunityEconomyService, communityEconomyService, VOICE_PRESETS };
