/**
 * Community Games, Interactive Activities & Voting Service
 * Trivia bank, word-chain, number guessing, hangman, polls & anonymous feedback screening.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const TRIVIA_BANK = [
    { q: 'Which HTTP status code indicates rate limiting?', a: '429', choices: ['401', '403', '429', '503'] },
    { q: 'What is the time complexity of binary search?', a: 'O(log n)', choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'] },
    { q: 'Which Discord.js flag enables Components V2 layouts?', a: 'IsComponentsV2', choices: ['IsComponentsV2', 'Ephemeral', 'SuppressEmbeds', 'Crossposted'] },
    { q: 'Which protocol is default for PostgreSQL connections?', a: '5432', choices: ['3306', '5432', '6379', '27017'] },
    { q: 'Who owns Aquin Bot Suite?', a: 'Aquin Anil', choices: ['Aquin Anil', 'Discord Inc', 'Unknown', 'AutoBot'] },
];

class CommunityGamesService {
    constructor() {
        this.guesses = new Map();    // channelId -> { target, attempts }
        this.wordChains = new Map(); // channelId -> { lastWord, used: Set }
        this.hangmen = new Map();    // channelId -> { word, guessed: Set, wrong: number }
        this.polls = new Map();      // pollId -> { question, options, votes: Map<userId, idx> }
    }

    getRandomTrivia() {
        return TRIVIA_BANK[Math.floor(Math.random() * TRIVIA_BANK.length)];
    }

    startGuessGame(channelId, max = 100) {
        const target = Math.floor(Math.random() * max) + 1;
        this.guesses.set(String(channelId), { target, attempts: 0, max });
        return { max };
    }

    submitGuess(channelId, num) {
        const game = this.guesses.get(String(channelId));
        if (!game) return { status: 'no_game' };
        game.attempts += 1;
        if (num === game.target) {
            this.guesses.delete(String(channelId));
            return { status: 'win', target: game.target, attempts: game.attempts };
        }
        return { status: num < game.target ? 'higher' : 'lower', attempts: game.attempts };
    }

    playWordChain(channelId, word) {
        const clean = String(word || '').trim().toLowerCase().replace(/[^a-z]/g, '');
        if (clean.length < 2) return { ok: false, reason: 'Word must contain at least 2 letters.' };
        const id = String(channelId);
        const state = this.wordChains.get(id) || { lastWord: null, used: new Set() };
        if (state.used.has(clean)) return { ok: false, reason: `\`${clean}\` was already used.` };
        if (state.lastWord && clean[0] !== state.lastWord[state.lastWord.length - 1]) {
            return { ok: false, reason: `Word must start with **${state.lastWord[state.lastWord.length - 1].toUpperCase()}**.` };
        }
        state.lastWord = clean;
        state.used.add(clean);
        this.wordChains.set(id, state);
        return { ok: true, word: clean, nextLetter: clean[clean.length - 1], chainLength: state.used.size };
    }

    startHangman(channelId, word = 'discord') {
        const clean = String(word).toLowerCase().replace(/[^a-z]/g, '') || 'discord';
        this.hangmen.set(String(channelId), { word: clean, guessed: new Set(), wrong: 0, maxWrong: 6 });
        return this.renderHangman(channelId);
    }

    guessHangmanLetter(channelId, letter) {
        const state = this.hangmen.get(String(channelId));
        if (!state) return null;
        const ch = String(letter || '').toLowerCase()[0];
        if (!ch || !/[a-z]/.test(ch)) return this.renderHangman(channelId);
        if (!state.guessed.has(ch)) {
            state.guessed.add(ch);
            if (!state.word.includes(ch)) state.wrong += 1;
        }
        return this.renderHangman(channelId);
    }

    renderHangman(channelId) {
        const state = this.hangmen.get(String(channelId));
        if (!state) return null;
        const masked = state.word.split('').map((c) => (state.guessed.has(c) ? c : '_')).join(' ');
        const won = !masked.includes('_');
        const lost = state.wrong >= state.maxWrong;
        if (won || lost) this.hangmen.delete(String(channelId));
        return { masked, wrong: state.wrong, maxWrong: state.maxWrong, won, lost, answer: (won || lost) ? state.word : null };
    }

    createPoll(question, options = []) {
        const id = `POLL-${Date.now().toString(36).toUpperCase()}`;
        const poll = { id, question: String(question).slice(0, 200), options: options.slice(0, 10), votes: new Map() };
        this.polls.set(id, poll);
        return poll;
    }
}

const communityGamesService = new CommunityGamesService();
module.exports = { CommunityGamesService, communityGamesService, TRIVIA_BANK };
