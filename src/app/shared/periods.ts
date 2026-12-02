/**
 * Period and interval choices used by every page filter, in one place so the
 * Overview, the stage tabs and the intro pages always agree.
 */
export type Interval = 'weekly' | 'monthly' | 'quarterly';
export type PresetId =
  | 'this-month'
  | 'this-quarter'
  | 'last-6-months'
  | 'last-12-months'
  | 'all-time';
export type PeriodId = PresetId | 'custom';
export interface SimpleDate {
  year: number;
  month: number;
  date: number;
}

export const PERIODS: { id: PresetId; label: string; months: number }[] = [
  { id: 'this-month', label: 'This month', months: 1 },
  { id: 'this-quarter', label: 'This quarter', months: 3 },
  { id: 'last-6-months', label: 'Last 6m', months: 6 },
  { id: 'last-12-months', label: 'Last 12m', months: 12 },
  { id: 'all-time', label: 'All time', months: 30 },
];

export const INTERVALS: { id: Interval; label: string }[] = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
];

const DAYS_PER_MONTH = 30.4;

function dayNumber(d: SimpleDate): number {
  return Date.UTC(d.year, d.month, d.date) / 86_400_000;
}

/** Length of a period in months. A custom range without both dates counts as 6. */
export function monthsFor(
  period: PeriodId,
  from: SimpleDate | null = null,
  to: SimpleDate | null = null,
): number {
  if (period === 'custom') {
    if (!from || !to) return 6;
    const days = Math.abs(dayNumber(to) - dayNumber(from));
    return Math.min(36, Math.max(0.25, days / DAYS_PER_MONTH));
  }
  return PERIODS.find((p) => p.id === period)?.months ?? 6;
}

/** True when something `ageDays` old falls inside a period of `months`. */
export function inPeriod(ageDays: number, months: number): boolean {
  return ageDays <= months * DAYS_PER_MONTH;
}

/** Chart bucket labels for a period, split by the chosen interval. */
export function bucketsFor(months: number, interval: Interval): string[] {
  const make = (n: number, prefix: string) =>
    Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`);
  if (interval === 'weekly') return make(Math.max(2, Math.round(months * 4.33)), 'Wk ');
  if (interval === 'monthly') return make(Math.max(2, Math.round(months)), 'Mo ');
  return make(Math.max(2, Math.round(months / 3)), 'Q');
}

/** Human label for the current period choice. */
export function periodLabel(period: PeriodId): string {
  if (period === 'custom') return 'Custom range';
  return PERIODS.find((p) => p.id === period)?.label ?? '';
}
