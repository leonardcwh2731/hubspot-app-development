import { useMemo, useState } from 'react';
import { Box, Button, Divider, Flex, Heading, Icon, Select, Tag, Text, Tile } from '@hubspot/ui-extensions';
import { introSuggestions, linkedinSearch } from '@veraops/shared/fixtures';
import type { IntroSuggestion, Person } from '@veraops/shared/types';
import { matches, useSearchBar, useShowAll } from './SearchBar.tsx';

/**
 * Intro Path · Suggestions: warm introduction paths into target accounts,
 * laid out step 1 -> step 2 (two connectors) -> target, the same shape as the
 * Warm Intro Path card on a contact record.
 */

function PersonTile({ badge, person, note }: { badge: string; person: Person; note?: string }) {
  return (
    <Tile compact>
      <Flex direction="column" gap="small">
        <Flex direction="row" gap="small" align="center" wrap="wrap">
          <Tag variant="success">{badge}</Tag>
          <Text format={{ fontWeight: 'bold' }}>{person.name}</Text>
        </Flex>
        <Text variant="microcopy">
          {person.jobTitle} · {person.company}
        </Text>
        {note ? <Text variant="microcopy">{note}</Text> : null}
        <Flex direction="row">
          <Button href={{ url: linkedinSearch(person.name), external: true }}>Open LinkedIn</Button>
        </Flex>
      </Flex>
    </Tile>
  );
}

function PathCard({ path }: { path: IntroSuggestion }) {
  const [refreshed, setRefreshed] = useState(false);
  return (
    <Tile>
      <Flex direction="column" gap="medium">
        <Flex direction="row" gap="small" align="center" wrap="wrap">
          <Text format={{ fontWeight: 'bold' }}>Path into {path.target}</Text>
          <Tag>{path.playbook}</Tag>
        </Flex>
        <PersonTile badge="Step 1" person={path.step1} note="Your relationship. Ask here first." />
        <Tile compact>
          <Flex direction="column" gap="small">
            <Flex direction="row">
              <Tag variant="info">Step 2</Tag>
            </Flex>
            <Flex direction="row" gap="medium" wrap="wrap">
              {path.connectors.map((c, i) => (
                <Box key={c.person.name} flex={1}>
                  <PersonTile badge={`Connector ${i + 1}`} person={c.person} note={c.note} />
                </Box>
              ))}
            </Flex>
          </Flex>
        </Tile>
        <Tile compact>
          <Flex direction="column" gap="small">
            <Flex direction="row" gap="small" align="center">
              <Tag variant="warning">Target</Tag>
              <Text format={{ fontWeight: 'bold' }}>{path.target}</Text>
            </Flex>
            <Text variant="microcopy">{path.targetNote}</Text>
          </Flex>
        </Tile>
        <Divider />
        <Flex direction="row" gap="small" align="center">
          <Button variant="secondary" onClick={() => setRefreshed(true)}>
            <Icon name="refresh" /> Refresh path
          </Button>
          {refreshed ? <Tag variant="success">✓ Path refreshed</Tag> : null}
        </Flex>
      </Flex>
    </Tile>
  );
}

export function SuggestionsPage() {
  const all = useMemo(() => introSuggestions(), []);
  const [playbook, setPlaybook] = useState('all');
  const { query, bar } = useSearchBar('paths', 'Search by name or target account');

  const filtered = all.filter(
    (p) =>
      matches(query, p.step1.name, p.target, ...p.connectors.map((c) => c.person.name)) &&
      (playbook === 'all' || p.playbook === playbook),
  );
  const { visible, more } = useShowAll(filtered);

  return (
    <Flex direction="column" gap="medium">
      <Heading>Suggestions</Heading>
      <Text variant="microcopy">{filtered.length} warm introduction paths. Work each from step 1 to the target.</Text>
      {bar}
      <Select
        label="Playbook"
        name="paths-playbook"
        value={playbook}
        options={[
          { label: 'All playbooks', value: 'all' },
          { label: 'Past positions', value: 'Past positions' },
          { label: 'LinkedIn engagement', value: 'LinkedIn engagement' },
        ]}
        onChange={(v) => setPlaybook(String(v))}
      />
      {visible.length === 0 ? <Text variant="microcopy">No paths match the filters.</Text> : null}
      {visible.map((p) => (
        <PathCard key={p.id} path={p} />
      ))}
      {more}
    </Flex>
  );
}
