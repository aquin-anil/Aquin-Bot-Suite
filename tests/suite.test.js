/**
 * Vexora v2.0 — Automated Unit & Integration Tests
 * Zero external test runner required (run via `node tests/suite.test.js`).
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const assert = require('assert');
const { BRANDING } = require('../src/core/branding');
const { redactSecrets, truncateOutput, assertOwnerOnly, generateErrorId } = require('../src/core/errors');
const { isGuildAllowed } = require('../src/core/guildScope');
const { rateLimiter, validators } = require('../src/core/rateLimiter');
const { featureFlags } = require('../src/core/featureFlags');
const { memberService } = require('../src/services/expansion/memberService');
const { roleService } = require('../src/services/expansion/roleService');
const { channelService } = require('../src/services/expansion/channelService');
const { automationService } = require('../src/services/expansion/automationService');
const { communityGamesService } = require('../src/services/expansion/communityGamesService');
const { backupService } = require('../src/services/expansion/backupService');
const { computeServerHealthScore, computeEngagementScore, toCSV, generateWeeklyDigest } = require('../src/services/expansion/analyticsService');
const { computeTrustScore, triageMessage, buildCaseEvidencePack } = require('../src/services/trustScoreService');
const { ticketAiService } = require('../src/services/ticketAiService');
const { communityEconomyService } = require('../src/services/communityService');
const { t } = require('../src/i18n');

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        passed += 1;
        console.log(`  PASS  ${name}`);
    } catch (err) {
        failed += 1;
        console.error(`  FAIL  ${name}: ${err.message}`);
    }
}

console.log('\nRunning Vexora v2.0 Test Suite...\n');

test('BRANDING config exposes the Vexora project identity and maintainer', () => {
    assert.strictEqual(BRANDING.owner, 'Aquin Anil');
    assert.strictEqual(BRANDING.portfolioUrl, 'https://v0-aquin.vercel.app');
    assert.strictEqual(BRANDING.suiteName, 'Vexora');
    assert.strictEqual(BRANDING.botName, 'Vexora');
    assert.ok(BRANDING.attribution.includes('Aquin Anil'));
    assert.ok(BRANDING.htmlFooter().includes('v0-aquin.vercel.app'));
    assert.strictEqual(BRANDING.exportMetadata('test').maintainer, 'Aquin Anil');
});

test('Secret redaction, truncation, Error IDs & owner-only guard', () => {
    const red = redactSecrets('token=gsk_123456789012345678901234567890 db=postgresql://user:pass@host/db');
    assert.ok(!red.includes('gsk_12345678901234567890'));
    assert.ok(!red.includes('user:pass@host'));
    assert.ok(truncateOutput('x'.repeat(200), 50).includes('truncated'));
    assert.ok(generateErrorId('TST').startsWith('TST-'));
    assert.strictEqual(assertOwnerOnly('12345', ['12345']), true);
    assert.throws(() => assertOwnerOnly('99999', ['12345']));
});

test('Primary guild scoping obeys PRIMARY_GUILD_ID', () => {
    process.env.PRIMARY_GUILD_ID = '111111111111111111';
    assert.strictEqual(isGuildAllowed('111111111111111111'), true);
    assert.strictEqual(isGuildAllowed('222222222222222222'), false);
    delete process.env.PRIMARY_GUILD_ID;
    assert.strictEqual(isGuildAllowed('222222222222222222'), true);
});

test('Rate limiter and validators enforce limits & ReDoS safety', () => {
    rateLimiter.clear('u1');
    assert.strictEqual(rateLimiter.consume('u1', { maxRequests: 2, windowMs: 5000 }).allowed, true);
    assert.strictEqual(rateLimiter.consume('u1', { maxRequests: 2, windowMs: 5000 }).allowed, true);
    assert.strictEqual(rateLimiter.consume('u1', { maxRequests: 2, windowMs: 5000 }).allowed, false);
    assert.strictEqual(validators.isSnowflake('123456789012345678'), true);
    assert.strictEqual(validators.isSnowflake('abc'), false);
    assert.strictEqual(validators.isSafeRegex('(a+)+'), false);
    assert.strictEqual(validators.isSafeRegex('hello\\s+world'), true);
    assert.strictEqual(validators.assertTimezone('Asia/Kolkata'), 'Asia/Kolkata');
});

test('Feature flags toggle modules independently', () => {
    assert.strictEqual(featureFlags.isEnabled('g1', 'ai'), false);
    featureFlags.setEnabled('g1', 'ai', true);
    assert.strictEqual(featureFlags.isEnabled('g1', 'ai'), true);
    assert.strictEqual(featureFlags.isEnabled('g2', 'ai'), false);
});

test('MemberService notes, tags, timezone, search & GDPR delete', () => {
    memberService.addNote('g1', 'u1', { text: 'VIP helper', authorId: 'mod1' });
    memberService.addTag('g1', 'u1', 'developer');
    memberService.setTimezone('g1', 'u1', 'Asia/Kolkata');
    assert.strictEqual(memberService.searchDirectory('g1', 'developer').length, 1);
    const exp = memberService.exportUserData('g1', 'u1');
    assert.strictEqual(exp.data.timezone, 'Asia/Kolkata');
    assert.strictEqual(memberService.deleteUserData('g1', 'u1'), true);
});

test('RoleService temp role expiration, permission analysis & conflict check', () => {
    roleService.assignTempRole('g1', { userId: 'u1', roleId: 'r1', durationMs: 1 });
    const due = roleService.getDueExpirations('g1', Date.now() + 120000);
    assert.strictEqual(due.length, 1);
    const analysis = roleService.analyzeRolePermissions([
        { id: '1', name: 'Admin', managed: false, permissions: ['Administrator'] },
        { id: '2', name: 'Member', managed: false, permissions: ['SendMessages'] },
    ]);
    assert.strictEqual(analysis.riskyRoles, 1);
    const conflicts = roleService.detectConflicts([{ id: '1', name: 'Mod' }, { id: '2', name: 'mod' }]);
    assert.strictEqual(conflicts.duplicateNames.length, 1);
});

test('ChannelService evaluates media/image/link/qa/read-only modes', () => {
    channelService.setChannelMode('c1', 'qa-only');
    assert.strictEqual(channelService.evaluateMessage('c1', { content: 'hello' }).allowed, false);
    assert.strictEqual(channelService.evaluateMessage('c1', { content: 'how are you?' }).allowed, true);
    channelService.setChannelMode('c2', 'link-only');
    assert.strictEqual(channelService.evaluateMessage('c2', { content: 'check https://v0-aquin.vercel.app' }).allowed, true);
    channelService.recordActivity('g1', 'c1');
    assert.strictEqual(channelService.getLeaderboard('g1')[0].count, 1);
});

test('AutomationService keyword, phrase & safe regex rules', () => {
    const r = automationService.addRule('g1', { name: 'Docs', triggerType: 'keyword', triggerValue: 'docs', responseText: 'Visit docs!' });
    const hits = automationService.evaluateMessage('g1', 'Where are the docs?', 'c1');
    assert.strictEqual(hits.length, 1);
    assert.strictEqual(automationService.removeRule('g1', r.id), true);
    assert.throws(() => automationService.addRule('g1', { name: 'Bad', triggerType: 'regex', triggerValue: '(a+)+$' }));
});

test('CommunityGamesService word-chain, guess & hangman', () => {
    assert.strictEqual(communityGamesService.playWordChain('gc1', 'apple').ok, true);
    assert.strictEqual(communityGamesService.playWordChain('gc1', 'banana').ok, false);
    assert.strictEqual(communityGamesService.playWordChain('gc1', 'elephant').ok, true);
    communityGamesService.startHangman('gc2', 'bot');
    const st = communityGamesService.guessHangmanLetter('gc2', 'b');
    assert.strictEqual(st.masked, 'b _ _');
});

test('BackupService SHA-256 checksum verification & diff', () => {
    const mockGuild = { id: 'g9', name: 'Test Guild', roles: { cache: new Map([['1', { id: '1', name: 'Admin', color: 0, position: 1 }]]) }, channels: { cache: new Map() } };
    const b1 = backupService.createSnapshot(mockGuild, { createdBy: 'admin', label: 'v1' });
    assert.strictEqual(backupService.verifyIntegrity('g9', b1.code).ok, true);
    mockGuild.channels.cache.set('c1', { id: 'c1', name: 'general', type: 0 });
    const b2 = backupService.createSnapshot(mockGuild, { createdBy: 'admin', label: 'v2' });
    const diff = backupService.diffBackups('g9', b1.code, b2.code);
    assert.ok(diff.totalChanges >= 1);
});

test('AnalyticsService health score, engagement, digest & CSV', () => {
    const h = computeServerHealthScore({ activeMemberRatio: 0.7, ticketsResolvedRatio: 0.9, hasBackups: true, hasLogging: true });
    assert.ok(h.score >= 85 && h.grade === 'A');
    assert.ok(computeEngagementScore({ messagesPerDay: 100, voiceMinutesPerDay: 60, memberCount: 50 }) > 0);
    assert.ok(toCSV([{ a: 1, b: 'hi,there' }]).includes('"hi,there"'));
    assert.ok(generateWeeklyDigest({ guildName: 'Demo', health: h, engagementScore: 80 }).includes('Weekly Community Digest'));
});

test('TrustScore, TicketAI KB, Economy & i18n packs', () => {
    const trust = computeTrustScore({ accountAgeDays: 2, hasCustomAvatar: false });
    assert.strictEqual(trust.tier, 'restricted');
    assert.strictEqual(triageMessage({ content: 'free discord-nitro-gift.xyz', authorTrustScore: 20 }).decision, 'quarantine_for_staff_review');
    assert.ok(buildCaseEvidencePack({ guildId: 'g1', userId: 'u1', username: 'Test', trust }).markdown.includes('Aquin Anil'));
    ticketAiService.addKnowledgeEntry('g1', { question: 'How to link Minecraft?', answer: 'Run /minecraft link', tags: ['minecraft'] });
    assert.strictEqual(ticketAiService.findRelevantKnowledge('g1', 'minecraft').length, 1);
    ticketAiService.recordRating({ guildId: 'g1', ticketId: 't1', userId: 'u1', stars: 5 });
    assert.strictEqual(ticketAiService.getAverageRating('g1').average, 5);
    assert.strictEqual(communityEconomyService.claimDaily('g1', 'eco_u1').claimed, true);
    const xpResult = communityEconomyService.addXp('g1', 'xp_regression_user', 1000);
    assert.strictEqual(xpResult.level, 4);
    assert.strictEqual(xpResult.xp, 100);
    assert.strictEqual(xpResult.leveledUp, true);
    assert.throws(() => communityEconomyService.addXp('g1', 'xp_regression_user', -5), /positive finite number/);
    assert.ok(t('welcomeTitle', 'ml').includes('Vexora'));
    assert.ok(t('welcomeTitle', 'hi').includes('Vexora'));
});

console.log(`\nResults: ${passed} passed, ${failed} failed.\n`);
process.exit(failed > 0 ? 1 : 0);
