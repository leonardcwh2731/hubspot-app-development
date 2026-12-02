import { useState } from 'react';
import { hubspot, Button, Flex, Text, useExtensionContext } from '@hubspot/ui-extensions';
import type { ClientStatus } from '@veraops/shared/api';
import { api } from './useVeraOps.ts';

/**
 * VeraOps · Client Status (record tab).
 *
 * Is this contact a client, how is the work going, and how happy are they.
 * "No" greys out the rest. Each change is sent to the backend, where it would
 * feed tiering and the follow-up cadence.
 */

const STAGES: ClientStatus['engagement'][] = ['Engage', 'Expand', 'Ended'];
const SCALE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

hubspot.extend<'crm.record.tab'>(() => <ClientStatusCard />);

function ChoiceRow<T extends string | number>({
  options,
  value,
  disabled,
  onPick,
}: {
  options: T[];
  value: T;
  disabled?: boolean;
  onPick: (value: T) => void;
}) {
  return (
    <Flex direction="row" gap="extra-small" wrap="wrap">
      {options.map((option) => (
        <Button
          key={String(option)}
          variant={value === option ? 'primary' : 'secondary'}
          disabled={disabled}
          onClick={() => onPick(option)}
        >
          {String(option)}
        </Button>
      ))}
    </Flex>
  );
}

function ClientStatusCard() {
  const context = useExtensionContext<'crm.record.tab'>();
  const contactId = String(context.crm.objectId);
  const [status, setStatus] = useState<ClientStatus>({ isClient: true, engagement: 'Engage', satisfaction: 8 });

  const update = (patch: Partial<ClientStatus>) => {
    const next = { ...status, ...patch };
    setStatus(next);
    void api.setClientStatus(contactId, next);
  };

  return (
    <Flex direction="column" gap="medium">
      <Flex direction="column" gap="small">
        <Text format={{ fontWeight: 'bold' }}>Client</Text>
        <ChoiceRow
          options={['Yes', 'No']}
          value={status.isClient ? 'Yes' : 'No'}
          onPick={(v) => update({ isClient: v === 'Yes' })}
        />
      </Flex>

      <Flex direction="column" gap="small">
        <Text format={{ fontWeight: 'bold' }}>Stage</Text>
        <ChoiceRow
          options={STAGES}
          value={status.engagement}
          disabled={!status.isClient}
          onPick={(engagement) => update({ engagement })}
        />
        <Text variant="microcopy">
          Engage = still working together · Expand = buying more · Ended = paused for now
        </Text>
      </Flex>

      <Flex direction="column" gap="small">
        <Text format={{ fontWeight: 'bold' }}>Satisfaction</Text>
        <ChoiceRow
          options={SCALE}
          value={status.satisfaction}
          disabled={!status.isClient}
          onPick={(satisfaction) => update({ satisfaction })}
        />
        <Text variant="microcopy">10 = likely advocate · 5 = average · 1 = likely to leave</Text>
      </Flex>
    </Flex>
  );
}
