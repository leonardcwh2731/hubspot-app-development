import { useState } from 'react';
import {
  hubspot,
  Divider,
  Flex,
  Heading,
  Link,
  Statistics,
  StatisticsItem,
  Tag,
  Text,
  Tile,
} from '@hubspot/ui-extensions';
import { money } from '@veraops/shared/format';
import type { Confidence, Signal } from '@veraops/shared/types';
import { Loading, RefreshButton } from './parts.tsx';
import { api, useContactIntelligence } from './useVeraOps.ts';

/**
 * VeraOps · Signals (record tab).
 *
 * The reasons to reach out today, newest first, each with a confidence tag,
 * plus two rough estimates the signals feed: buying intent and deal value.
 */

hubspot.extend<'crm.record.tab'>(() => <SignalsCard />);

function confidenceVariant(confidence: Confidence): 'success' | 'warning' | 'default' {
  if (confidence === 'High') return 'success';
  if (confidence === 'Medium') return 'warning';
  return 'default';
}

function age(days: number): string {
  if (days < 7) return `${days}d ago`;
  if (days < 60) return `${Math.round(days / 7)}w ago`;
  return `${Math.round(days / 30)}mo ago`;
}

function SignalTile({ signal }: { signal: Signal }) {
  return (
    <Tile compact>
      <Flex direction="row" justify="between" align="start" gap="small">
        <Flex direction="column" gap="extra-small">
          <Flex direction="row" gap="small" wrap="wrap" align="center">
            <Text format={{ fontWeight: 'bold' }}>{signal.type}</Text>
            <Tag variant={confidenceVariant(signal.confidence)}>{signal.confidence}</Tag>
          </Flex>
          <Text>{signal.detail}</Text>
          {signal.url ? <Link href={{ url: signal.url, external: true }}>Search the news</Link> : null}
        </Flex>
        <Text variant="microcopy">{age(signal.daysAgo)}</Text>
      </Flex>
    </Tile>
  );
}

function SignalsCard() {
  const { contactId, data, error } = useContactIntelligence();
  const [status, setStatus] = useState<string | null>(null);

  if (!data) {
    return <Loading error={error} />;
  }
  const signals = [...data.signals].sort((a, b) => a.daysAgo - b.daysAgo);

  return (
    <Flex direction="column" gap="medium">
      <Statistics>
        <StatisticsItem label="Est. buying intent" number={`${data.buyingIntent}%`} />
        <StatisticsItem label="Est. deal value" number={money(data.dealValue)} />
      </Statistics>
      <Text variant="microcopy">
        Engagement signals (site visits, replies, repeat activity) move buying intent. Need signals
        (a new hire, a launch, a raise) move the deal value estimate.
      </Text>

      <Divider />
      <Heading>Signals</Heading>
      {signals.map((signal) => (
        <SignalTile key={signal.id} signal={signal} />
      ))}

      <Divider />
      <RefreshButton
        label="Refresh signals"
        status={status}
        onClick={() => void api.refresh(contactId, 'signals').then(setStatus)}
      />
    </Flex>
  );
}
