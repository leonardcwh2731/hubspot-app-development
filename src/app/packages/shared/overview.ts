/**
 * Fixture model behind the Overview page. One model scaled by the period's
 * length, so longer periods always show more activity than shorter ones.
 * The numbers are invented for the demo; none come from a client.
 */
import { bucketsFor, type Interval } from './periods.ts';

export interface TrendPoint {
  bucket: string;
  backlog: number;
  dormantIn: number;
  reactivatedOut: number;
}

export interface OverviewData {
  startBacklog: number;
  endBacklog: number;
  newDormant: number;
  reDormant: number;
  reactivated: number;
  trend: TrendPoint[];
  funnel: { suggested: number; reached: number; replied: number; meetings: number; deals: number; dealValue: number };
}

/** Splits `total` over `n` buckets so the parts add back up exactly. */
export function spread(total: number, n: number): number[] {
  const base = Math.floor(total / n);
  const extra = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0));
}

export function overviewData(months: number, interval: Interval): OverviewData {
  const buckets = bucketsFor(months, interval);
  const n = buckets.length;
  // demo values: a backlog that ends near 90 and starts higher for longer looks back
  const endBacklog = 90;
  const startBacklog = Math.round(endBacklog + months * 1.5);
  const newDormant = Math.round(months * 5);
  const reDormant = Math.round(months * 2);
  // the backlog only changes through these three flows, so they must balance
  const reactivated = startBacklog - endBacklog + newDormant + reDormant;

  const ins = spread(newDormant + reDormant, n);
  const outs = spread(reactivated, n);
  let backlog = startBacklog;
  const trend = buckets.map((bucket, i) => {
    backlog += ins[i] - outs[i];
    return { bucket, backlog, dormantIn: ins[i], reactivatedOut: outs[i] };
  });

  // demo values: about 60 suggestions a month (3 a weekday)
  const suggested = Math.round(months * 60);
  const reached = Math.round(suggested * 0.65);
  const replied = Math.round(reached * 0.4);
  const meetings = Math.round(replied * 0.45);
  const deals = Math.max(1, Math.round(meetings * 0.25));
  return {
    startBacklog,
    endBacklog,
    newDormant,
    reDormant,
    reactivated,
    trend,
    funnel: { suggested, reached, replied, meetings, deals, dealValue: deals * 45_000 },
  };
}
