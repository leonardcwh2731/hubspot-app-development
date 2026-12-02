import { useMemo, useState } from 'react';
import { BarChart, Button, Divider, Flex, Heading, NumberInput, Tag, Text, Tile } from '@hubspot/ui-extensions';
import { linkedinSearch, referrers } from '@veraops/shared/fixtures';
import { bucketsFor, inPeriod } from '@veraops/shared/periods';
import type { Referrer } from '@veraops/shared/types';
import { Choices } from './PeriodPicker.tsx';
import { matches, useSearchBar, useShowAll } from './SearchBar.tsx';
import { usePeriod } from './usePeriod.tsx';

/**
 * Intro Path · Referrers: everyone who has introduced the client to someone,
 * with how many intros they made and how many became deals.
 */

type Op = 'gte' | 'lte';

/** At least / at most filter; 0 means no filter. */
export function passes(value: number, op: Op, n: number): boolean {
  if (n <= 0) return true;
  return op === 'gte' ? value >= n : value <= n;
}

function Threshold({
  title,
  name,
  op,
  setOp,
  n,
  setN,
}: {
  title: string;
  name: string;
  op: Op;
  setOp: (op: Op) => void;
  n: number;
  setN: (n: number) => void;
}) {
  return (
    <Flex direction="column" gap="small">
      <Text format={{ fontWeight: 'bold' }}>{title}</Text>
      <Choices
        options={[
          { id: 'gte', label: 'At least' },
          { id: 'lte', label: 'At most' },
        ]}
        value={op}
        onPick={setOp}
      />
      <NumberInput label="Number (0 = no filter)" name={name} min={0} value={n} onChange={setN} />
    </Flex>
  );
}

function ReferrerTile({ r }: { r: Referrer }) {
  return (
    <Tile>
      <Flex direction="column" gap="small">
        <Flex direction="row" justify="between" align="start" wrap="wrap" gap="small">
          <Flex direction="column" gap="extra-small">
            <Text format={{ fontWeight: 'bold' }}>{r.name}</Text>
            <Text variant="microcopy">
              {r.jobTitle} · {r.company}
            </Text>
          </Flex>
          <Flex direction="row" gap="small">
            <Tag>{r.introsMade} intros</Tag>
            <Tag variant="success">{r.dealsClosed} deals</Tag>
          </Flex>
        </Flex>
        <Text variant="microcopy">
          Last introduction about {r.lastIntroWeeks} weeks ago. Known for {r.yearsKnown} years. Recent
          talks: {r.discussed}.
        </Text>
        <Divider />
        <Flex direction="row">
          <Button href={{ url: linkedinSearch(r.name), external: true }}>Open LinkedIn</Button>
        </Flex>
      </Flex>
    </Tile>
  );
}

export function IntroOverviewPage() {
  const all = useMemo(() => referrers(), []);
  const time = usePeriod('referrers');
  const [introsOp, setIntrosOp] = useState<Op>('gte');
  const [introsN, setIntrosN] = useState(0);
  const [dealsOp, setDealsOp] = useState<Op>('gte');
  const [dealsN, setDealsN] = useState(0);

  const filters = (
    <Flex direction="column" gap="medium">
      {time.picker}
      <Threshold title="Intros made" name="intros" op={introsOp} setOp={setIntrosOp} n={introsN} setN={setIntrosN} />
      <Threshold title="Deals closed" name="deals" op={dealsOp} setOp={setDealsOp} n={dealsN} setN={setDealsN} />
    </Flex>
  );
  const { query, bar } = useSearchBar('referrers', 'Search by name or company', filters);

  const filtered = all.filter(
    (r) =>
      matches(query, r.name, r.company) &&
      inPeriod(r.ageDays, time.months) &&
      passes(r.introsMade, introsOp, introsN) &&
      passes(r.dealsClosed, dealsOp, dealsN),
  );
  const { visible, more } = useShowAll(filtered);

  // demo values: a gentle wave of intros per bucket
  const chart = bucketsFor(time.months, time.interval).flatMap((bucket, i) => [
    { bucket, kind: 'Introduced to you', count: 3 + ((i * 5 + 2) % 7) },
    { bucket, kind: 'You introduced', count: 2 + ((i * 3 + 1) % 5) },
    { bucket, kind: 'Became a deal', count: 1 + ((i * 2 + 1) % 3) },
  ]);

  return (
    <Flex direction="column" gap="medium">
      <Heading>Referrers</Heading>
      <Text variant="microcopy">{filtered.length} people who have introduced the client to someone.</Text>
      {bar}
      <BarChart
        data={chart}
        axes={{
          x: { field: 'bucket', fieldType: 'category', label: 'Interval' },
          y: { field: 'count', fieldType: 'linear', label: 'Introductions' },
          options: { groupFieldByColor: 'kind' },
        }}
        options={{ title: `Introductions · ${time.label}`, showLegend: true, showTooltips: true }}
      />
      {visible.length === 0 ? <Text variant="microcopy">No referrers match the filters.</Text> : null}
      {visible.map((r) => (
        <ReferrerTile key={r.id} r={r} />
      ))}
      {more}
    </Flex>
  );
}
