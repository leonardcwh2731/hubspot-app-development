import { Button, Divider, Flex, Tag, Text, Tile } from '@hubspot/ui-extensions';
import { linkedinSearch } from '@veraops/shared/fixtures';
import type { IcpFit, StageContact } from '@veraops/shared/types';

/** One detailed card per contact; the shared format for the four stage tabs. */

function icpVariant(fit: IcpFit): 'success' | 'warning' | 'error' {
  if (fit === 'Pass') return 'success';
  if (fit === 'Borderline') return 'warning';
  return 'error';
}

function Block({ title, lines }: { title: string; lines: string[] }) {
  return (
    <Flex direction="column" gap="extra-small">
      <Text format={{ fontWeight: 'bold' }}>{title}</Text>
      {lines.map((line) => (
        <Text key={line} variant="microcopy">
          {line}
        </Text>
      ))}
    </Flex>
  );
}

function ContactTile({ c }: { c: StageContact }) {
  return (
    <Tile>
      <Flex direction="column" gap="medium">
        <Flex direction="row" justify="between" align="start" wrap="wrap" gap="small">
          <Flex direction="column" gap="extra-small">
            <Text format={{ fontWeight: 'bold' }}>{c.name}</Text>
            <Text variant="microcopy">
              {c.jobTitle} · {c.company} · {c.email}
            </Text>
          </Flex>
          {c.daysDormant !== undefined ? (
            <Tag variant="warning">{c.daysDormant} days quiet</Tag>
          ) : c.status ? (
            <Tag variant="success">{c.status}</Tag>
          ) : null}
        </Flex>

        <Flex direction="row" gap="small" wrap="wrap">
          <Tag>{c.source}</Tag>
          <Tag variant={c.pastClient ? 'success' : 'default'}>
            {c.pastClient ? 'Past client' : 'Not a client yet'}
          </Tag>
          {c.satisfaction !== undefined ? <Tag>Satisfaction {c.satisfaction}/10</Tag> : null}
          {c.engagement ? <Tag>Stage: {c.engagement}</Tag> : null}
          {c.daysDormant !== undefined && c.status ? <Tag>{c.status}</Tag> : null}
        </Flex>

        <Flex direction="column" gap="extra-small">
          <Flex direction="row" gap="small" align="center">
            <Text format={{ fontWeight: 'bold' }}>ICP fit</Text>
            <Tag variant={icpVariant(c.icpFit)}>{c.icpFit}</Tag>
          </Flex>
          <Text variant="microcopy">{c.icpNote}</Text>
        </Flex>

        <Block title="Past relationship" lines={[c.pastRelationship]} />
        {c.reactivation ? (
          <Block
            title="Latest reconnection"
            lines={[`Trigger: ${c.reactivation.trigger}`, `Angle: ${c.reactivation.angle}`]}
          />
        ) : null}
        <Block title="What next" lines={[c.forwardPotential]} />

        <Divider />
        <Flex direction="row" gap="small">
          <Button href={{ url: linkedinSearch(c.name), external: true }}>Open LinkedIn</Button>
        </Flex>
      </Flex>
    </Tile>
  );
}

export function ContactList({ contacts }: { contacts: StageContact[] }) {
  if (contacts.length === 0) {
    return <Text variant="microcopy">No contacts match the current filters.</Text>;
  }
  return (
    <Flex direction="column" gap="medium">
      {contacts.map((c) => (
        <ContactTile key={c.id} c={c} />
      ))}
    </Flex>
  );
}
