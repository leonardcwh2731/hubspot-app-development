import { useState } from 'react';
import { hubspot, Divider, Flex, Tag, Text } from '@hubspot/ui-extensions';
import { money } from '@veraops/shared/format';
import { Loading, RefreshButton } from './parts.tsx';
import { api, useContactIntelligence } from './useVeraOps.ts';

/**
 * VeraOps · Deal Analysis (sidebar).
 *
 * Benchmarks for this contact's tier, then the two closest past deals, so the
 * operator can see what a deal with someone like this usually looks like.
 */

hubspot.extend<'crm.record.sidebar'>(() => <DealAnalysisCard />);

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Flex direction="column" gap="extra-small" align="center">
      <Text format={{ fontWeight: 'bold' }}>{value}</Text>
      <Text variant="microcopy">{label}</Text>
    </Flex>
  );
}

function DealAnalysisCard() {
  const { contactId, data, error } = useContactIntelligence();
  const [status, setStatus] = useState<string | null>(null);

  if (!data) {
    return <Loading error={error} />;
  }
  const b = data.benchmark;

  return (
    <Flex direction="column" gap="medium">
      <Flex direction="row" gap="small" align="center">
        <Text format={{ fontWeight: 'bold' }}>Benchmark</Text>
        <Tag variant="default">Tier {b.tier}</Tag>
      </Flex>
      <Flex direction="row" justify="center" gap="small">
        <Stat label="Win rate" value={`${b.winRate}%`} />
        <Stat label="Deal size" value={money(b.dealSize)} />
        <Stat label="Sales cycle" value={`${b.cycleMonths} mo`} />
      </Flex>

      {data.similarDeals.map((deal, index) => (
        <Flex key={deal.project} direction="column" gap="extra-small">
          <Divider />
          <Text format={{ fontWeight: 'bold' }}>Similar deal #{index + 1}</Text>
          <Text>
            {deal.project} at {deal.company}. {deal.summary}
          </Text>
        </Flex>
      ))}

      <Divider />
      <RefreshButton
        label="Refresh deal analysis"
        status={status}
        onClick={() => void api.refresh(contactId, 'deals').then(setStatus)}
      />
    </Flex>
  );
}
