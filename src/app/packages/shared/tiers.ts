/**
 * The tier rules Relationship Digest applies to every client, shown on the
 * Tier page. Rules are checked top to bottom; the first one that matches wins.
 * Examples are generic, not any client's targeting.
 */
export interface TierRule {
  tier: 'A' | 'B' | 'C' | 'D' | 'E';
  rule: string;
  ranked: boolean;
  examples: string[];
}

export const TIER_RULES: TierRule[] = [
  {
    tier: 'E',
    rule: 'Marked do not contact, or a connector with no business opportunity. Never suggested.',
    ranked: false,
    examples: ['A supplier the agency pays.', 'A colleague who still works at the agency.'],
  },
  {
    tier: 'D',
    rule: 'No verified email address. Kept, but parked until an address is found again.',
    ranked: false,
    examples: ['A former client whose old work address now bounces.'],
  },
  {
    tier: 'A',
    rule: 'Past client or prospect, and a fit for the ideal client profile.',
    ranked: true,
    examples: [
      'Head of Brand at a mid-size consumer brand who hired the agency before.',
      'Marketing director with a documented past pitch on file.',
    ],
  },
  {
    tier: 'B',
    rule: 'Past client, but not a fit for the ideal client profile today.',
    ranked: true,
    examples: ['An operations lead at a past client who does not own creative budget.'],
  },
  {
    tier: 'C',
    rule: 'Prospect outside the profile, or a connector with a real business opportunity.',
    ranked: true,
    examples: ['A producer at a peer studio who has sent referrals.', 'A prospect at a company below the size band.'],
  },
];

/** Fictional archetype: a brand-side agency client. Editable on the ICP page. */
export const DEFAULT_ICP = {
  idealCompany:
    'Brand-side companies (not agencies) of roughly 50 to 1,000 staff.\n' +
    'They buy creative production from outside partners at least once a year.',
  idealClient:
    'Marketing, brand, content or digital leaders who own creative spend.\n' +
    'A past project, pitch or unfinished thread on file beats seniority.',
  antiIcp:
    'Other agencies and production studios, unless the past work was brand-side.\n' +
    'Very large enterprises with no history together.',
};
