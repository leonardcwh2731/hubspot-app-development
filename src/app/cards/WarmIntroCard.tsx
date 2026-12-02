import { useState } from 'react';
import { hubspot, Divider, Flex, Link, Tag, Text, Tile } from '@hubspot/ui-extensions';
import { useCrmProperties } from '@hubspot/ui-extensions/crm';
import { linkedinSearch } from '@veraops/shared/fixtures';
import { Loading, RefreshButton } from './parts.tsx';
import { api, useContactIntelligence } from './useVeraOps.ts';

/**
 * VeraOps · Warm Intro Path (sidebar).
 *
 * How to reach a new account through this relationship: step 1 is this
 * contact, step 2 is two connectors (two separate routes in), and the target
 * is the account. Work it from top to bottom.
 */

hubspot.extend<'crm.record.sidebar'>(() => <WarmIntroCard />);

function WarmIntroCard() {
  const { properties } = useCrmProperties(['firstname', 'lastname', 'jobtitle', 'company']);
  const { contactId, data, error } = useContactIntelligence();
  const [status, setStatus] = useState<string | null>(null);

  if (!data) {
    return <Loading error={error} />;
  }
  const name = [properties.firstname, properties.lastname].filter(Boolean).join(' ') || 'This contact';
  const role = [properties.jobtitle, properties.company].filter(Boolean).join(' · ');
  const path = data.introPath;

  return (
    <Flex direction="column" gap="medium">
      <Tile compact>
        <Flex direction="column" gap="small">
          <Flex direction="row" gap="small" align="center" wrap="wrap">
            <Tag variant="info">Step 1</Tag>
            <Text format={{ fontWeight: 'bold' }}>{name}</Text>
          </Flex>
          {role ? <Text variant="microcopy">{role}</Text> : null}
          <Text variant="microcopy">{path.step1Note}</Text>
        </Flex>
      </Tile>

      <Tile compact>
        <Flex direction="column" gap="medium">
          <Flex direction="row">
            <Tag variant="info">Step 2</Tag>
          </Flex>
          {path.connectors.map((connector, index) => (
            <Flex key={connector.person.name} direction="column" gap="small">
              {index > 0 ? <Divider /> : null}
              <Flex direction="row" gap="small" align="center" wrap="wrap">
                <Tag variant="default">Connector {index + 1}</Tag>
                <Link href={{ url: linkedinSearch(connector.person.name), external: true }}>
                  {connector.person.name}
                </Link>
              </Flex>
              <Text variant="microcopy">
                {connector.person.jobTitle} · {connector.person.company}
              </Text>
              <Text variant="microcopy">{connector.note}</Text>
            </Flex>
          ))}
        </Flex>
      </Tile>

      <Tile compact>
        <Flex direction="column" gap="extra-small">
          <Flex direction="row" gap="small" align="center" wrap="wrap">
            <Tag variant="warning">Target</Tag>
            <Text format={{ fontWeight: 'bold' }}>{path.target}</Text>
          </Flex>
          <Text variant="microcopy">{path.targetNote}</Text>
        </Flex>
      </Tile>

      <RefreshButton
        label="Refresh path"
        status={status}
        onClick={() => void api.refresh(contactId, 'path').then(setStatus)}
      />
    </Flex>
  );
}
