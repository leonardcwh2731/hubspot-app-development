import { useMemo } from 'react';
import { AutoGrid, Divider, Flex, Heading, Tag, Text, Tile } from '@hubspot/ui-extensions';
import { dealStats, recentDeals } from '@veraops/shared/fixtures';
import { money } from '@veraops/shared/format';
import type { Deal } from '@veraops/shared/types';

/**
 * Deals: the last 15 deals and what they have in common. Warm and cold deals
 * are compared side by side, because the gap between them is the case for
 * working dormant relationships at all. Fixture data.
 */

function outcomeVariant(outcome: Deal['outcome']): 'success' | 'error' | 'warning' {
  if (outcome === 'Won') return 'success';
  if (outcome === 'Lost') return 'error';
  return 'warning';
}

function StatsTile({ title, deals }: { title: string; deals: Deal[] }) {
  const s = dealStats(deals);
  return (
    <Tile>
      <Flex direction="column" gap="small">
        <Text format={{ fontWeight: 'bold' }}>
          {title} ({deals.length})
        </Text>
        <Text>Win rate {s.winRate}%</Text>
        <Text>Average won deal {money(s.avgValue)}</Text>
        <Text>Average cycle {s.avgCycle} months</Text>
      </Flex>
    </Tile>
  );
}

export function DealsPage() {
  const deals = useMemo(() => recentDeals(), []);
  const warm = deals.filter((d) => d.source !== 'Cold outbound');
  const cold = deals.filter((d) => d.source === 'Cold outbound');

  return (
    <Flex direction="column" gap="large">
      <Heading>Last 15 deals</Heading>
      <Text variant="microcopy">
        Read a new contact against these to find the closest pattern. Demo data.
      </Text>
      <AutoGrid columnWidth={240} gap="medium" flexible>
        <StatsTile title="All deals" deals={deals} />
        <StatsTile title="Warm (past client, referral, reopen)" deals={warm} />
        <StatsTile title="Cold outbound" deals={cold} />
      </AutoGrid>
      <Divider />
      {deals.map((d) => (
        <Tile key={d.id}>
          <Flex direction="column" gap="small">
            <Text format={{ fontWeight: 'bold' }}>
              {d.contact.name} · {d.contact.company}
            </Text>
            <Text variant="microcopy">{d.contact.jobTitle}</Text>
            <Flex direction="row" gap="small" wrap="wrap">
              <Tag variant={outcomeVariant(d.outcome)}>{d.outcome}</Tag>
              <Tag>{money(d.value)}</Tag>
              <Tag>{d.cycleMonths} months</Tag>
              <Tag>{d.source}</Tag>
            </Flex>
            <Text variant="microcopy">Project: {d.project}</Text>
            <Text variant="microcopy">Signal that opened it: {d.signal}</Text>
            <Text variant="microcopy">Offer: {d.offer}</Text>
          </Flex>
        </Tile>
      ))}
    </Flex>
  );
}
