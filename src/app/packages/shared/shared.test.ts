/**
 * Tests for the pure logic the cards and pages rely on.
 * Run: npm test (Node's built-in test runner, no extra packages).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  contactIntelligence,
  dealStats,
  introSuggestions,
  recentDeals,
  referrers,
  stageContacts,
} from './fixtures.ts';
import { humanize, money, orFixture, percent, splitMulti } from './format.ts';
import { overviewData, spread } from './overview.ts';
import { bucketsFor, inPeriod, monthsFor } from './periods.ts';
import { TIER_RULES } from './tiers.ts';
import type { Stage } from './types.ts';

const STAGES: Stage[] = ['new-dormant', 'backlog', 're-dormant', 'reactivated'];

test('fixtures are the same on every load', () => {
  assert.deepEqual(stageContacts('backlog'), stageContacts('backlog'));
  assert.deepEqual(contactIntelligence(), contactIntelligence());
  assert.deepEqual(recentDeals(), recentDeals());
});

test('every fixture email is on example.com', () => {
  const emails = [
    ...STAGES.flatMap((s) => stageContacts(s).map((c) => c.email)),
    ...referrers().map((r) => r.email),
    ...recentDeals().map((d) => d.contact.email),
    ...introSuggestions().flatMap((p) => [p.step1.email, ...p.connectors.map((c) => c.person.email)]),
  ];
  assert.ok(emails.length > 100);
  for (const email of emails) {
    assert.match(email, /^[a-z]+\.[a-z]+@[a-z0-9]+\.example\.com$/);
  }
});

test('names never repeat within one stage list', () => {
  for (const stage of STAGES) {
    const names = stageContacts(stage).map((c) => c.name);
    assert.equal(new Set(names).size, names.length, stage);
  }
});

test('an intro path never uses the same person twice', () => {
  for (const path of introSuggestions()) {
    const names = [path.step1.name, ...path.connectors.map((c) => c.person.name)];
    assert.equal(new Set(names).size, names.length);
  }
});

test('re-dormant is sorted by days quiet and only it carries days quiet', () => {
  const quiet = stageContacts('re-dormant').map((c) => c.daysDormant ?? -1);
  assert.deepEqual(quiet, [...quiet].sort((a, b) => a - b));
  assert.ok(stageContacts('backlog').every((c) => c.daysDormant === undefined));
});

test('only past clients carry a satisfaction score', () => {
  for (const c of STAGES.flatMap((s) => stageContacts(s))) {
    assert.equal(c.satisfaction !== undefined, c.pastClient);
  }
});

test('deal stats ignore deals still in progress', () => {
  const deals = recentDeals();
  const closed = deals.filter((d) => d.outcome !== 'In progress');
  const won = closed.filter((d) => d.outcome === 'Won');
  assert.equal(dealStats(deals).winRate, Math.round((won.length / closed.length) * 100));
  assert.deepEqual(dealStats([]), { winRate: 0, avgValue: 0, avgCycle: 0 });
});

test('the backlog balances: start + in - out = end', () => {
  for (const months of [1, 3, 12, 30]) {
    const d = overviewData(months, 'monthly');
    assert.equal(d.startBacklog + d.newDormant + d.reDormant - d.reactivated, d.endBacklog);
    assert.equal(d.trend[d.trend.length - 1].backlog, d.endBacklog);
  }
});

test('longer periods never show less activity', () => {
  const short = overviewData(3, 'monthly').funnel;
  const long = overviewData(12, 'monthly').funnel;
  assert.ok(long.suggested > short.suggested);
  assert.ok(long.reached >= short.reached);
});

test('spread splits a total exactly', () => {
  assert.deepEqual(spread(10, 3), [4, 3, 3]);
  assert.equal(spread(97, 7).reduce((a, b) => a + b, 0), 97);
});

test('period helpers', () => {
  assert.equal(monthsFor('last-12-months'), 12);
  assert.equal(monthsFor('custom'), 6);
  const span = monthsFor('custom', { year: 2026, month: 0, date: 1 }, { year: 2026, month: 3, date: 1 });
  assert.ok(span > 2.9 && span < 3.1);
  assert.equal(inPeriod(30, 1), true);
  assert.equal(inPeriod(40, 1), false);
  assert.equal(bucketsFor(12, 'quarterly').length, 4);
  assert.equal(bucketsFor(0.5, 'monthly').length, 2);
});

test('format helpers', () => {
  assert.deepEqual(splitMulti('client; connector;'), ['client', 'connector']);
  assert.equal(humanize('do_not_contact'), 'Do Not Contact');
  assert.equal(humanize(''), '—');
  assert.equal(orFixture('  ', 'fallback'), 'fallback');
  assert.equal(orFixture('crm', 'fallback'), 'crm');
  assert.equal(money(84_000), '$84K');
  assert.equal(money(1_250_000), '$1.3M');
  assert.equal(percent(1, 0), 0);
});

test('tier rules check do-not-contact and unreachable before A to C', () => {
  assert.deepEqual(TIER_RULES.map((r) => r.tier), ['E', 'D', 'A', 'B', 'C']);
  assert.deepEqual(TIER_RULES.filter((r) => r.ranked).map((r) => r.tier), ['A', 'B', 'C']);
});
