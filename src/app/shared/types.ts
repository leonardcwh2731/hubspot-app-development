/** Shapes the cards and pages render. The backend would return these. */

export type Confidence = 'High' | 'Medium' | 'Low';
export type IcpFit = 'Pass' | 'Borderline' | 'Questionable';
export type Source = 'Newsletter' | 'Outbound' | 'Referral' | 'Inbound' | 'Past client' | 'LinkedIn';
export type Stage = 'new-dormant' | 'backlog' | 're-dormant' | 'reactivated';
export type Engagement = 'Engage' | 'Expand' | 'Ended';

export interface Person {
  name: string;
  jobTitle: string;
  company: string;
  email: string;
}

export interface Signal {
  id: string;
  type: 'Company news' | 'Hiring' | 'Job change' | 'Promotion' | 'LinkedIn post' | 'Past project';
  detail: string;
  daysAgo: number;
  confidence: Confidence;
  /** A search link, never a real article URL. */
  url?: string;
}

/** Everything the sidebar and tab cards show for one contact record. */
export interface ContactIntelligence {
  relationshipTypes: string[];
  tier: string;
  narrative: string;
  tone: string;
  cadence: string;
  initiation: string;
  topics: string;
  openThreads: string;
  referredBy: string;
  referralsReceived: string[];
  referralsGiven: string[];
  connections: number;
  followers: number;
  lastSuggested: string;
  lastOutcome: string;
  buyingIntent: number;
  dealValue: number;
  signals: Signal[];
  similar: { person: Person; why: string }[];
  introPath: { step1Note: string; connectors: { person: Person; note: string }[]; target: string; targetNote: string };
  benchmark: { tier: string; winRate: number; dealSize: number; cycleMonths: number };
  similarDeals: { project: string; company: string; summary: string }[];
  profileCandidates: { name: string; headline: string; slug: string }[];
}

/** One row on the four relationship-stage pages. */
export interface StageContact extends Person {
  id: string;
  stage: Stage;
  source: Source;
  pastClient: boolean;
  satisfaction?: number;
  engagement?: Engagement;
  ageDays: number;
  daysDormant?: number;
  status?: string;
  icpFit: IcpFit;
  icpNote: string;
  pastRelationship: string;
  reactivation?: { trigger: string; angle: string };
  forwardPotential: string;
}

export interface Referrer extends Person {
  id: string;
  introsMade: number;
  dealsClosed: number;
  ageDays: number;
  lastIntroWeeks: number;
  yearsKnown: number;
  discussed: string;
}

export interface IntroSuggestion {
  id: string;
  playbook: 'Past positions' | 'LinkedIn engagement';
  step1: Person;
  connectors: { person: Person; note: string }[];
  target: string;
  targetNote: string;
}

export interface Deal {
  id: string;
  contact: Person;
  project: string;
  value: number;
  cycleMonths: number;
  outcome: 'Won' | 'Lost' | 'In progress';
  source: 'Warm reopen' | 'Past client' | 'Referral' | 'Cold outbound';
  signal: string;
  offer: string;
}
