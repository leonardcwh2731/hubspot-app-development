import { useState } from 'react';
import {
  hubspot,
  AutoGrid,
  Box,
  Button,
  Divider,
  Flex,
  Icon,
  Input,
  Link,
  Tag,
  Text,
} from '@hubspot/ui-extensions';
import { linkedinSearch } from '@veraops/shared/fixtures';
import { Loading } from './parts.tsx';
import { api, useContactIntelligence } from './useVeraOps.ts';

/**
 * VeraOps · After Actions (record tab).
 *
 * The same three after-actions the digest email offers, from inside HubSpot:
 * mark important, do not contact, and fix a wrong LinkedIn profile. Each
 * choice goes to the backend so the next digest respects it.
 */

hubspot.extend<'crm.record.tab'>(() => <AfterActionsCard />);

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function AfterActionsCard() {
  const { contactId, data, error } = useContactIntelligence();
  const [important, setImportant] = useState(false);
  const [doNotContact, setDoNotContact] = useState(false);
  const [showProfiles, setShowProfiles] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  if (!data) {
    return <Loading error={error} />;
  }

  const toggleImportant = () => {
    const next = !important;
    setImportant(next);
    void api.setAfterAction(contactId, next ? 'important' : 'normal');
  };
  const toggleDoNotContact = () => {
    const next = !doNotContact;
    setDoNotContact(next);
    void api.setAfterAction(contactId, next ? 'do_not_contact' : 'allow_contact');
  };
  const chooseProfile = (choice: string | null, message: string) => {
    void api.setLinkedInProfile(contactId, choice).then(() => setStatus(message));
  };

  return (
    <Flex direction="column" gap="medium">
      <AutoGrid columnWidth={200} flexible gap="medium">
        <Flex direction="column" gap="small">
          <Text format={{ fontWeight: 'bold' }}>Importance</Text>
          <Tag variant={important ? 'warning' : 'default'}>{important ? 'Important' : 'Normal'}</Tag>
          <Button variant="secondary" onClick={toggleImportant}>
            <Icon name="star" /> {important ? 'Set to normal' : 'Mark as important'}
          </Button>
        </Flex>
        <Flex direction="column" gap="small">
          <Text format={{ fontWeight: 'bold' }}>Contact status</Text>
          <Tag variant={doNotContact ? 'error' : 'success'}>
            {doNotContact ? 'Do not contact' : 'OK to contact'}
          </Tag>
          <Button variant="secondary" onClick={toggleDoNotContact}>
            <Icon name="block" /> {doNotContact ? 'Allow contact' : 'Do not contact'}
          </Button>
        </Flex>
      </AutoGrid>

      <Divider />

      <Flex direction="column" gap="small">
        <Text format={{ fontWeight: 'bold' }}>LinkedIn profile</Text>
        <Flex direction="row">
          <Button variant="secondary" onClick={() => setShowProfiles((v) => !v)}>
            <Icon name="linkedin" /> Wrong LinkedIn profile
          </Button>
        </Flex>

        {showProfiles ? (
          <Flex direction="column" gap="medium">
            <Text variant="microcopy">Pick the right person:</Text>
            <AutoGrid columnWidth={160} flexible gap="small">
              {data.profileCandidates.map((candidate) => (
                <Flex key={candidate.slug} direction="column" align="center" gap="extra-small">
                  <Tag variant="info">{initials(candidate.name)}</Tag>
                  <Button onClick={() => chooseProfile(candidate.slug, `Profile set to ${candidate.slug}`)}>
                    {candidate.name}
                  </Button>
                  <Text variant="microcopy">{candidate.headline}</Text>
                  <Link href={{ url: linkedinSearch(candidate.name), external: true }}>
                    {candidate.slug}
                  </Link>
                </Flex>
              ))}
            </AutoGrid>
            <AutoGrid columnWidth={150} flexible gap="small">
              <Button onClick={() => setShowInput((v) => !v)}>
                <Icon name="edit" /> Enter URL by hand
              </Button>
              <Button onClick={() => chooseProfile(null, 'Marked: no correct profile')}>
                <Icon name="notEditable" /> None of these
              </Button>
            </AutoGrid>
            {showInput ? (
              <Flex direction="row" gap="small" align="end">
                <Text>linkedin.com/in/</Text>
                <Box flex={1}>
                  <Input
                    label="LinkedIn username"
                    name="linkedinUsername"
                    placeholder="username"
                    value={slug}
                    onChange={setSlug}
                  />
                </Box>
                <Button
                  variant="primary"
                  disabled={!slug.trim()}
                  onClick={() => chooseProfile(slug.trim(), 'Profile sent to VeraOps')}
                >
                  Submit
                </Button>
              </Flex>
            ) : null}
          </Flex>
        ) : null}
      </Flex>

      {status ? <Tag variant="success">✓ {status}</Tag> : null}
    </Flex>
  );
}
