/**
 * /games — Interactive Community Games & Polls (Trivia, Guess, Word-Chain, Hangman, Poll)
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const { SlashCommandBuilder } = require('discord.js');
const { BRANDING } = require('../../core/branding');
const { communityGamesService } = require('../../services/expansion/communityGamesService');
const { buildBrandedCard, v2Payload } = require('../../ui/componentsV2');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('games')
        .setDescription('Interactive community games: trivia, guess, word-chain, hangman, and polls')
        .addSubcommand((s) => s.setName('trivia').setDescription('Get a trivia question'))
        .addSubcommand((s) => s.setName('guess').setDescription('Start or guess in Number Guessing')
            .addIntegerOption((o) => o.setName('number').setDescription('Your guess (omit to start)')))
        .addSubcommand((s) => s.setName('wordchain').setDescription('Submit a word to the channel word-chain')
            .addStringOption((o) => o.setName('word').setDescription('Your word').setRequired(true)))
        .addSubcommand((s) => s.setName('hangman').setDescription('Start or guess a letter in Hangman')
            .addStringOption((o) => o.setName('letter').setDescription('Single letter (omit to start)')))
        .addSubcommand((s) => s.setName('poll').setDescription('Create a quick community poll')
            .addStringOption((o) => o.setName('question').setDescription('Poll question').setRequired(true))
            .addStringOption((o) => o.setName('options').setDescription('Comma-separated options').setRequired(true))),

    name: 'games',
    aliases: ['play', 'trivia', 'wordchain'],
    category: 'fun',

    async execute(interactionOrMessage, args = []) {
        const isSlash = interactionOrMessage.isCommand?.();
        const chId = interactionOrMessage.channelId;
        const sub = isSlash ? interactionOrMessage.options.getSubcommand() : (args[0]?.toLowerCase() || 'trivia');

        if (sub === 'guess') {
            const num = isSlash ? interactionOrMessage.options.getInteger('number') : (args[1] ? Number(args[1]) : null);
            if (num === null || Number.isNaN(num)) {
                const { max } = communityGamesService.startGuessGame(chId, 100);
                return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Number Guess Started', body: `I picked a number between **1 and ${max}**. Run \`/games guess <number>\`!` })));
            }
            const res = communityGamesService.submitGuess(chId, num);
            const msg = res.status === 'win'
                ? `You guessed **${res.target}** in **${res.attempts}** tries!`
                : res.status === 'no_game'
                    ? 'No active game — run `/games guess` first.'
                    : `Try **${res.status.toUpperCase()}**! (Attempt #${res.attempts})`;
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Number Guess', body: msg, accentColor: res.status === 'win' ? BRANDING.successColor : BRANDING.infoColor })));
        }

        if (sub === 'wordchain') {
            const word = isSlash ? interactionOrMessage.options.getString('word', true) : (args[1] || '');
            const res = communityGamesService.playWordChain(chId, word);
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: 'Word Chain',
                accentColor: res.ok ? BRANDING.successColor : BRANDING.warningColor,
                body: res.ok ? `Accepted **${res.word}**! Chain length: **${res.chainLength}**. Next letter: **${res.nextLetter.toUpperCase()}**.` : res.reason,
            })));
        }

        if (sub === 'hangman') {
            const letter = isSlash ? interactionOrMessage.options.getString('letter') : args[1];
            const state = letter ? communityGamesService.guessHangmanLetter(chId, letter) : communityGamesService.startHangman(chId);
            if (!state) return interactionOrMessage.reply(v2Payload(buildBrandedCard({ title: 'Hangman', body: 'Start a game with `/games hangman` first.' })));
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: state.won ? 'Hangman — You Won!' : state.lost ? 'Hangman — Game Over' : 'Hangman',
                body: `\`${state.masked}\`\nWrong guesses: **${state.wrong}/${state.maxWrong}**${state.answer ? `\nAnswer: **${state.answer}**` : ''}`,
            })));
        }

        if (sub === 'poll' && isSlash) {
            const q = interactionOrMessage.options.getString('question', true);
            const opts = interactionOrMessage.options.getString('options', true).split(',').map((s) => s.trim()).filter(Boolean);
            const poll = communityGamesService.createPoll(q, opts);
            return interactionOrMessage.reply(v2Payload(buildBrandedCard({
                title: `📊 Poll: ${poll.question}`,
                body: poll.options.map((o, i) => `**${i + 1}.** ${o}`).join('\n'),
            })));
        }

        const t = communityGamesService.getRandomTrivia();
        return interactionOrMessage.reply(v2Payload(buildBrandedCard({
            title: 'Trivia Challenge',
            body: `**${t.q}**\n\n${t.choices.map((c, i) => `\`${i + 1}.\` ${c}`).join('\n')}\n\n||Answer: **${t.a}**||`,
        })));
    },
};
