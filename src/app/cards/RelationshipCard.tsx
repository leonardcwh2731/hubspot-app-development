import { useState } from 'react';
import { hubspot, Button, Flex, Icon, Link, Tag, Text } from '@hubspot/ui-extensions';
import { useCrmProperties } from '@hubspot/ui-extensions/crm';
import { humanize, orFixture, relationshipVariant, splitMulti, withCommas } from '@veraops/shared/format';
import { linkedinSearch } from '@veraops/shared/fixtures';
import { Field, Loading, Section } from './parts.tsx';
import { useContactIntelligence } from './useVeraOps.ts';

/**
 * VeraOps · Relationship (sidebar).
 *
 * The digest's relationship context on the contact record: type and tier, the
 * narrative, how the two sides talk, open threads, the referral network, and
 * when VeraOps last suggested this person. CRM properties win; the backend (or
 * the fixture) fills anything the CRM does not have yet.
 */

const PROPERTIES = [
  'veraops_relationship_type',
  'veraops_contact_tier',
  'veraops_relationship_narrative',
  'veraops_tone_classification',
  'veraops_cadence_pattern',
  'veraops_initiation_ratio',
  'veraops_conversation_topics',
  'veraops_unfinished_threads',
  'veraops_referrer_name',
  'veraops_digest_suggested_date',
  'veraops_digest_outcome',
];

hubspot.extend<'crm.record.sidebar'>(() => <RelationshipCard />);

function People({ label, names }: { label: string; names: string[] }) {
  return (
    <Flex direction="column" gap="extra-small">
      <Text variant="microcopy">{label}</Text>
      {names.length === 0 ? <Text>None recorded</Text> : null}
      {names.map((name) => (
        <Link key={name} href={{ url: linkedinSearch(name), external: true }}>
          {name}
        </Link>
      ))}
    </Flex>
  );
}

function RelationshipCard() {
  const { properties, isLoading, isRefetching, refetch } = useCrmProperties(PROPERTIES);
  const { data, error } = useContactIntelligence();
  const [opened, setOpened] = useState(false);

  if (isLoading || !data) {
    return <Loading error={error} />;
  }

  const typesFromCrm = splitMulti(properties.veraops_relationship_type);
  const types = typesFromCrm.length > 0 ? typesFromCrm : data.relationshipTypes;
  const tier = orFixture(properties.veraops_contact_tier, `Tier ${data.tier}`);

  return (
    <Flex direction="column" gap="medium">
      <Flex direction="row" gap="small" wrap="wrap">
        {types.map((type) => (
          <Tag key={type} variant={relationshipVariant(type)}>
            {humanize(type)}
          </Tag>
        ))}
        <Tag variant="default">{humanize(tier)}</Tag>
      </Flex>

      <Section title="Summary">
        <Field label="Narrative">
          {orFixture(properties.veraops_relationship_narrative, data.narrative)}
        </Field>
      </Section>

      <Section title="Communication style">
        <Field label="Tone">{orFixture(properties.veraops_tone_classification, data.tone)}</Field>
        <Field label="Cadence">{orFixture(properties.veraops_cadence_pattern, data.cadence)}</Field>
        <Field label="Who starts the conversation">
          {orFixture(properties.veraops_initiation_ratio, data.initiation)}
        </Field>
      </Section>

      <Section title="Topics and open threads">
        <Field label="Topics">{orFixture(properties.veraops_conversation_topics, data.topics)}</Field>
        <Field label="Unfinished threads">
          {orFixture(properties.veraops_unfinished_threads, data.openThreads)}
        </Field>
      </Section>

      <Section title="Network">
        <People
          label="Referred by"
          names={[orFixture(properties.veraops_referrer_name, data.referredBy)]}
        />
        <People label="Introduced you to" names={data.referralsReceived} />
        <People label="You introduced them to" names={data.referralsGiven} />
        <Field label="Connections · followers">
          {`${withCommas(data.connections)} · ${withCommas(data.followers)}`}
        </Field>
      </Section>

      <Section title="Digest">
        <Field label="Last suggested">
          {orFixture(properties.veraops_digest_suggested_date, data.lastSuggested)}
        </Field>
        <Field label="Outcome">{orFixture(properties.veraops_digest_outcome, data.lastOutcome)}</Field>
      </Section>

      <Flex direction="column" gap="small">
        <Button variant="secondary" disabled={isRefetching} onClick={() => void refetch()}>
          <Icon name="refresh" /> {isRefetching ? 'Refreshing…' : 'Reload from CRM'}
        </Button>
        <Button variant="primary" onClick={() => setOpened(true)}>
          Open VeraOps dashboard
        </Button>
        {opened ? (
          <Text variant="microcopy">Open the VeraOps app page from the HubSpot app menu.</Text>
        ) : null}
      </Flex>
    </Flex>
  );
}
