/**
 * Synthetic fixtures. Every card and page renders from these until a backend
 * answers. All people, companies and numbers are generated from fixed seeds,
 * so the screens look the same on every load and nothing here is real.
 */
import { between, pick, seeded, type Rng } from './random.ts';
import { COMPANIES, FIRST_NAMES, JOB_TITLES, LAST_NAMES, fakeEmail } from './names.ts';
import type {
  ContactIntelligence,
  Deal,
  Engagement,
  IcpFit,
  IntroSuggestion,
  Person,
  Referrer,
  Source,
  Stage,
  StageContact,
} from './types.ts';

const SOURCES: Source[] = ['Newsletter', 'Outbound', 'Referral', 'Inbound', 'Past client', 'LinkedIn'];

/** A fake person. `used` stops the same name appearing twice in one list. */
export function fakePerson(rng: Rng, used: Set<string> = new Set()): Person {
  for (let tries = 0; tries < 50; tries++) {
    const first = pick(rng, FIRST_NAMES);
    const last = pick(rng, LAST_NAMES);
    const name = `${first} ${last}`;
    if (used.has(name)) continue;
    used.add(name);
    const company = pick(rng, COMPANIES);
    return { name, jobTitle: pick(rng, JOB_TITLES), company, email: fakeEmail(first, last, company) };
  }
  throw new Error('Ran out of unique fake names');
}

/** A LinkedIn people-search link for a fake name (never a profile URL). */
export function linkedinSearch(name: string): string {
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(name)}`;
}

// ---------------------------------------------------------------- contact record

/** The fixture behind every contact-record card. */
export function contactIntelligence(seed = 7): ContactIntelligence {
  const rng = seeded(seed);
  const used = new Set<string>();
  const people = Array.from({ length: 8 }, () => fakePerson(rng, used));
  const target = pick(rng, COMPANIES);
  return {
    relationshipTypes: ['client'],
    tier: 'A',
    narrative:
      'Past client. Worked together on a brand film in 2023 and a launch campaign in 2024, ' +
      'both delivered on time. Speaks up for the work internally and has sent two introductions.',
    tone: 'Warm · direct',
    cadence: 'Quarterly check-ins, now 4 months quiet',
    initiation: '60% you · 40% them',
    topics: 'Brand refresh, hiring plans, next-year video budget',
    openThreads: '1 open: asked about a Q4 follow-on project, no reply sent',
    referredBy: people[0].name,
    referralsReceived: [people[1].name, people[2].name],
    referralsGiven: [people[3].name],
    connections: 1240,
    followers: 3580,
    lastSuggested: 'May 12, 2026',
    lastOutcome: 'Replied, meeting booked',
    buyingIntent: 72,
    dealValue: 90_000,
    signals: [
      { id: 's1', type: 'Hiring', detail: 'Posted a Head of Brand role this week.', daysAgo: 5, confidence: 'High' },
      { id: 's2', type: 'Company news', detail: 'Announced a new product line for the autumn.', daysAgo: 9, confidence: 'Medium', url: 'https://www.google.com/search?q=product+line+launch' },
      { id: 's3', type: 'Promotion', detail: 'Promoted from Director to VP Marketing.', daysAgo: 40, confidence: 'Medium' },
      { id: 's4', type: 'Past project', detail: 'The 2024 launch campaign: hero film plus six social cut-downs.', daysAgo: 400, confidence: 'High' },
    ],
    similar: [
      { person: people[4], why: 'Same tier and cadence: a steady past client who has stayed engaged across several projects.' },
      { person: people[5], why: 'A connector like this one: modest direct spend, but a dependable source of warm introductions.' },
    ],
    introPath: {
      step1Note: 'Your strongest relationship in this network. Replies fast and has introduced you before.',
      connectors: [
        { person: people[6], note: `Worked on a 2024 project with this contact. Spent four years at ${target} before moving on.` },
        { person: people[7], note: `Comments on posts by ${target} leadership every week. A second, separate route in.` },
      ],
      target,
      targetNote: 'A consumer brand growing its in-house team. One introduction puts you in front of a decision maker.',
    },
    benchmark: { tier: 'B', winRate: 42, dealSize: 80_000, cycleMonths: 3 },
    similarDeals: [
      { project: 'The launch campaign', company: pick(rng, COMPANIES), summary: 'Same company size and the same marketing-led buyer. Opened from a warm referral and closed in three months.' },
      { project: 'The site relaunch', company: pick(rng, COMPANIES), summary: 'A stalled internal project that needed an outside partner, the shape this relationship is taking now.' },
    ],
    profileCandidates: [1, 2, 3].map((n) => ({
      name: people[0].name,
      headline: `${pick(rng, JOB_TITLES)} at ${pick(rng, COMPANIES)}`,
      slug: `${people[0].name.toLowerCase().replace(' ', '-')}-${100 + n * 37}`,
    })),
  };
}

// ---------------------------------------------------------------- stage pages

const PAST: Record<Source, string> = {
  Newsletter: 'Opens most newsletter issues but has never booked a call.',
  Outbound: 'Replied once to an outbound email, then went quiet.',
  Referral: 'Came in as a referral; one early call that never moved forward.',
  Inbound: 'Sent an enquiry, received a proposal, never answered.',
  'Past client': 'One delivered project, then the relationship cooled.',
  LinkedIn: 'Traded a few LinkedIn messages, then it went quiet.',
};
const TRIGGERS = ['Announced a funding round.', 'Posted several senior roles.', 'Opened a new office.', 'Launched a new product.'];
const ANGLES = ['Tie the news to the original project.', 'Use the milestone as a light opener.', 'Lead with the past result.'];
const FORWARD = [
  'Warm enough for a first call. Keep it specific.',
  'High leverage. Could open a larger scope.',
  'Low priority. Revisit when there is capacity.',
  'Strong candidate. Good history, room to grow.',
];
const REACTIVATED_STATUS = ['Ongoing conversation', 'Meeting booked', 'Proposal sent', 'Deal closed'];

function icpNote(fit: IcpFit, company: string): string {
  if (fit === 'Pass') return `${company} fits the ideal company and role.`;
  if (fit === 'Borderline') return `${company} is borderline: size or sector is marginal.`;
  return `${company} sits outside the usual profile. Review before outreach.`;
}

/** 24 contacts for one stage tab, spread from a few days to about two years old. */
export function stageContacts(stage: Stage, count = 24): StageContact[] {
  const seeds: Record<Stage, number> = { 'new-dormant': 11, backlog: 23, 're-dormant': 37, reactivated: 41 };
  const rng = seeded(seeds[stage]);
  const used = new Set<string>();
  const out: StageContact[] = [];
  for (let i = 0; i < count; i++) {
    const person = fakePerson(rng, used);
    const source = SOURCES[i % SOURCES.length];
    const pastClient = source === 'Past client' || rng() < 0.2;
    const roll = rng();
    const icpFit: IcpFit = roll < 0.6 ? 'Pass' : roll < 0.85 ? 'Borderline' : 'Questionable';
    const contact: StageContact = {
      ...person,
      id: `${stage}-${i}`,
      stage,
      source,
      pastClient,
      satisfaction: pastClient ? between(rng, 4, 10) : undefined,
      engagement: pastClient ? pick<Engagement>(rng, ['Engage', 'Expand', 'Ended']) : undefined,
      ageDays: Math.round(5 + (i / Math.max(1, count - 1)) * 690),
      icpFit,
      icpNote: icpNote(icpFit, person.company),
      pastRelationship: PAST[source],
      forwardPotential: pick(rng, FORWARD),
    };
    if (stage === 're-dormant' || stage === 'reactivated') {
      contact.reactivation = { trigger: pick(rng, TRIGGERS), angle: pick(rng, ANGLES) };
    }
    if (stage === 're-dormant') {
      contact.daysDormant = between(rng, 3, 58);
      contact.status = rng() < 0.3 ? 'Replied once' : 'No reply';
    }
    if (stage === 'reactivated') {
      contact.status = REACTIVATED_STATUS[i % REACTIVATED_STATUS.length];
    }
    out.push(contact);
  }
  if (stage === 're-dormant') {
    out.sort((a, b) => (a.daysDormant ?? 0) - (b.daysDormant ?? 0));
  }
  return out;
}

// ---------------------------------------------------------------- intro pages

/** People who have introduced the client to someone. */
export function referrers(count = 24): Referrer[] {
  const rng = seeded(53);
  const used = new Set<string>();
  const topics = ['accounts that fit your ideal client', 'a round of introductions next month', 'co-marketing', 'a shared client'];
  return Array.from({ length: count }, (_, i) => {
    const introsMade = between(rng, 1, 12);
    return {
      ...fakePerson(rng, used),
      id: `referrer-${i}`,
      introsMade,
      dealsClosed: Math.round(introsMade * rng() * 0.5),
      ageDays: Math.round(5 + (i / Math.max(1, count - 1)) * 690),
      lastIntroWeeks: between(rng, 1, 11),
      yearsKnown: between(rng, 2, 7),
      discussed: `${pick(rng, topics)} and ${pick(rng, topics)}`,
    };
  });
}

/** Warm introduction paths into target accounts. */
export function introSuggestions(count = 20): IntroSuggestion[] {
  const rng = seeded(67);
  return Array.from({ length: count }, (_, i) => {
    const used = new Set<string>();
    const playbook = i % 2 === 0 ? 'Past positions' : 'LinkedIn engagement';
    const step1 = fakePerson(rng, used);
    const target = pick(rng, COMPANIES);
    const first = step1.name.split(' ')[0];
    const connectors = [0, 1].map((n) => ({
      person: fakePerson(rng, used),
      note:
        playbook === 'Past positions'
          ? `Worked with ${first} before. Spent ${between(rng, 2, 6)} years at ${target}${n ? ' in a senior role' : ''}.`
          : `Knows ${first} well and comments back and forth with a ${target} decision maker on LinkedIn.`,
    }));
    return {
      id: `path-${i}`,
      playbook,
      step1,
      connectors,
      target,
      targetNote: 'Either connector has history there, so one introduction reaches a decision maker.',
    };
  });
}

// ---------------------------------------------------------------- deals

/** The last 15 deals, used for patterns on the Deal page and the deal card. */
export function recentDeals(count = 15): Deal[] {
  const rng = seeded(79);
  const used = new Set<string>();
  const projects = ['Brand film', 'Launch campaign', 'Social content series', 'Site relaunch', 'Product video pack'];
  const signals = ['New Head of Brand in the last 90 days', 'Raised a funding round', 'Launching a new product', 'Reopened a past thread'];
  const sources: Deal['source'][] = ['Warm reopen', 'Past client', 'Referral', 'Cold outbound'];
  return Array.from({ length: count }, (_, i) => {
    const source = pick(rng, sources);
    const warm = source !== 'Cold outbound';
    const roll = rng();
    const outcome: Deal['outcome'] = roll < (warm ? 0.7 : 0.35) ? 'Won' : roll < 0.9 ? 'Lost' : 'In progress';
    return {
      id: `deal-${i}`,
      contact: fakePerson(rng, used),
      project: pick(rng, projects),
      value: between(rng, warm ? 9 : 5, warm ? 26 : 14) * 10_000,
      cycleMonths: Math.round((warm ? 1.5 + rng() * 1.5 : 3.5 + rng() * 2.5) * 10) / 10,
      outcome,
      source,
      signal: pick(rng, signals),
      offer: 'Hero piece plus cut-downs, shot in one block',
    };
  });
}

/** Win rate, average won value and average won cycle for a list of deals. */
export function dealStats(deals: Deal[]): { winRate: number; avgValue: number; avgCycle: number } {
  const closed = deals.filter((d) => d.outcome !== 'In progress');
  const won = deals.filter((d) => d.outcome === 'Won');
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  return {
    winRate: closed.length ? Math.round((won.length / closed.length) * 100) : 0,
    avgValue: Math.round(avg(won.map((d) => d.value))),
    avgCycle: Math.round(avg(won.map((d) => d.cycleMonths)) * 10) / 10,
  };
}
