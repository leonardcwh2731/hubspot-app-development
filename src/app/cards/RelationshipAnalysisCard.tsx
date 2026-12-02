import { useState } from 'react';
import { hubspot, Divider, Flex, Link, Text } from '@hubspot/ui-extensions';
import { linkedinSearch } from '@veraops/shared/fixtures';
import { Loading, RefreshButton } from './parts.tsx';
import { api, useContactIntelligence } from './useVeraOps.ts';

/**
 * VeraOps · Similar Relationships (sidebar).
 *
 * The contacts whose relationship with the client most looks like this one,
 * so the operator can compare and reuse what worked.
 */

hubspot.extend<'crm.record.sidebar'>(() => <RelationshipAnalysisCard />);

function RelationshipAnalysisCard() {
  const { contactId, data, error } = useContactIntelligence();
  const [status, setStatus] = useState<string | null>(null);

  if (!data) {
    return <Loading error={error} />;
  }

  return (
    <Flex direction="column" gap="medium">
      <Text variant="microcopy">Relationships that behave like this one.</Text>
      {data.similar.map(({ person, why }, index) => (
        <Flex key={person.name} direction="column" gap="extra-small">
          <Divider />
          <Text format={{ fontWeight: 'bold' }}>Similar relationship #{index + 1}</Text>
          <Link href={{ url: linkedinSearch(person.name), external: true }}>{person.name}</Link>
          <Text variant="microcopy">
            {person.jobTitle} · {person.company}
          </Text>
          <Text variant="microcopy">{why}</Text>
        </Flex>
      ))}
      <Divider />
      <RefreshButton
        label="Refresh similar relationships"
        status={status}
        onClick={() => void api.refresh(contactId, 'similar').then(setStatus)}
      />
    </Flex>
  );
}
