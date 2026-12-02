import { useState } from 'react';
import { hubspot, Button, Divider, Flex, Heading, Input, Tag, Text, Toggle } from '@hubspot/ui-extensions';

/**
 * App settings, opened from HubSpot's connected-apps screen.
 *
 * Lets an admin say which VeraOps workspace this portal belongs to and which
 * cards to show. Values stay in the page: the experiment stopped before the
 * backend that would store them was switched on.
 */

hubspot.extend<'settings'>(() => <SettingsPage />);

const CARDS = ['Relationship', 'Signals', 'Outreach', 'After actions', 'Warm intro path', 'Deal analysis'];

function SettingsPage() {
  const [workspace, setWorkspace] = useState('');
  const [enabled, setEnabled] = useState<string[]>(CARDS);
  const [saved, setSaved] = useState(false);

  const toggle = (card: string) =>
    setEnabled((prev) => (prev.includes(card) ? prev.filter((c) => c !== card) : [...prev, card]));

  return (
    <Flex direction="column" gap="medium">
      <Heading>VeraOps settings</Heading>
      <Input
        label="VeraOps workspace ID"
        name="workspace"
        placeholder="ws_xxxxxxxx"
        value={workspace}
        onChange={(v) => {
          setWorkspace(v);
          setSaved(false);
        }}
      />
      <Divider />
      <Text format={{ fontWeight: 'bold' }}>Cards on the contact record</Text>
      {CARDS.map((card) => (
        <Toggle
          key={card}
          name={`card-${card}`}
          label={card}
          checked={enabled.includes(card)}
          onChange={() => toggle(card)}
        />
      ))}
      <Flex direction="row" gap="small" align="center">
        <Button variant="primary" disabled={!workspace.trim()} onClick={() => setSaved(true)}>
          Save
        </Button>
        {saved ? <Tag variant="success">✓ Saved for this session</Tag> : null}
      </Flex>
    </Flex>
  );
}
