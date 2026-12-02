import { useState } from 'react';
import {
  hubspot,
  AutoGrid,
  Button,
  Flex,
  Icon,
  Tag,
  Text,
  useExtensionContext,
} from '@hubspot/ui-extensions';
import { CrmActionButton, useCrmProperties } from '@hubspot/ui-extensions/crm';
import { api } from './useVeraOps.ts';

/**
 * VeraOps · Outreach (record tab).
 *
 * Row 1 re-verifies the contact's email through the backend. Row 2 opens
 * HubSpot's own email composer with a suggested subject and body filled in,
 * so the send is logged on the record like any other HubSpot email.
 */

type Draft = 'Reconnect' | 'Ask for a referral' | 'Follow up';
const DRAFTS: Draft[] = ['Reconnect', 'Ask for a referral', 'Follow up'];

/** The composer takes HTML; a blank paragraph between blocks keeps the spacing. */
export function emailBody(...paragraphs: string[]): string {
  return paragraphs.map((p) => `<p>${p}</p>`).join('<p>&nbsp;</p>');
}

// example copy, simplified: production drafts are written per contact by the digest.
function draftFor(kind: Draft, firstName: string): { subject: string; body: string } {
  const hi = `Hi ${firstName},`;
  const signOff = 'Best,<br />[Your name]';
  if (kind === 'Ask for a referral') {
    return {
      subject: 'A quick favour',
      body: emailBody(
        hi,
        'It has been good staying in touch. We are looking to meet a few more teams like yours.',
        'Is there one person you think we should talk to? Happy to return the favour.',
        signOff,
      ),
    };
  }
  if (kind === 'Follow up') {
    return {
      subject: 'Following up',
      body: emailBody(hi, 'Bringing this back to the top of your inbox, no pressure at all.', signOff),
    };
  }
  return {
    subject: 'Been a while',
    body: emailBody(
      hi,
      'Saw the news about the new launch and thought of the campaign we made together.',
      'Free for a short call in the next couple of weeks?',
      signOff,
    ),
  };
}

hubspot.extend<'crm.record.tab'>(() => <OutreachCard />);

function OutreachCard() {
  const context = useExtensionContext<'crm.record.tab'>();
  const { properties } = useCrmProperties(['firstname']);
  const [status, setStatus] = useState<string | null>(null);
  const firstName = properties.firstname || 'there';
  const contactId = String(context.crm.objectId);

  return (
    <Flex direction="column" gap="medium">
      <Text variant="microcopy">
        Re-check the email on file, or open a suggested draft in the HubSpot composer.
      </Text>
      {status ? <Tag variant="success">✓ {status}</Tag> : null}

      <Button
        variant="secondary"
        onClick={() => void api.refresh(contactId, 'email').then(setStatus)}
      >
        <Icon name="dataSync" /> Re-verify email
      </Button>

      <AutoGrid columnWidth={150} flexible gap="small">
        {DRAFTS.map((kind) => {
          const draft = draftFor(kind, firstName);
          return (
            <CrmActionButton
              key={kind}
              variant="secondary"
              actionType="SEND_EMAIL"
              actionContext={{
                objectTypeId: context.crm.objectTypeId,
                objectId: context.crm.objectId,
                initialEmailSubject: draft.subject,
                initialEmailBody: draft.body,
              }}
            >
              {kind}
            </CrmActionButton>
          );
        })}
      </AutoGrid>
    </Flex>
  );
}
