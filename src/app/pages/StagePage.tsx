import { useMemo, useState } from 'react';
import { Button, Flex, Heading, Text } from '@hubspot/ui-extensions';
import { stageContacts } from '@veraops/shared/fixtures';
import { inPeriod } from '@veraops/shared/periods';
import type { IcpFit, Source, Stage, StageContact } from '@veraops/shared/types';
import { ContactList } from './ContactList.tsx';
import { Choices } from './PeriodPicker.tsx';
import { matches, useSearchBar, useShowAll } from './SearchBar.tsx';
import { usePeriod } from './usePeriod.tsx';

/**
 * The four relationship-stage tabs share one page:
 * new dormant -> backlog -> re-dormant / reactivated.
 */

const COPY: Record<Stage, { title: string; blurb: string }> = {
  'new-dormant': { title: 'New dormant', blurb: 'went quiet in this period, past their usual cadence.' },
  backlog: { title: 'Backlog', blurb: 'were suggested in a digest but the client has not reached out yet.' },
  're-dormant': { title: 'Re-dormant', blurb: 'got an email but have not replied. Sorted by days quiet.' },
  reactivated: { title: 'Reactivated', blurb: 'replied and are moving towards a deal.' },
};

const SOURCES: Source[] = ['Newsletter', 'Outbound', 'Referral', 'Inbound', 'Past client', 'LinkedIn'];
type ClientFilter = 'all' | 'client' | 'prospect';
type IcpFilter = 'all' | IcpFit;

/** Applies every filter on the stage page. Exported for reuse and tests. */
export function filterContacts(
  contacts: StageContact[],
  opts: { query: string; months: number; sources: Source[]; client: ClientFilter; icp: IcpFilter; status: string },
): StageContact[] {
  return contacts.filter(
    (c) =>
      matches(opts.query, c.name, c.company, c.jobTitle) &&
      inPeriod(c.ageDays, opts.months) &&
      (opts.sources.length === 0 || opts.sources.includes(c.source)) &&
      (opts.client === 'all' || (opts.client === 'client') === c.pastClient) &&
      (opts.icp === 'all' || c.icpFit === opts.icp) &&
      (opts.status === 'all' || c.status === opts.status),
  );
}

export function StagePage({ stage }: { stage: Stage }) {
  const contacts = useMemo(() => stageContacts(stage), [stage]);
  const statuses = useMemo(
    () => [...new Set(contacts.map((c) => c.status).filter((s): s is string => Boolean(s)))],
    [contacts],
  );
  const time = usePeriod(`stage-${stage}`);
  const [sources, setSources] = useState<Source[]>([]);
  const [client, setClient] = useState<ClientFilter>('all');
  const [icp, setIcp] = useState<IcpFilter>('all');
  const [status, setStatus] = useState('all');

  const toggleSource = (s: Source) =>
    setSources((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const filters = (
    <Flex direction="column" gap="medium">
      {time.picker}
      <Text format={{ fontWeight: 'bold' }}>Source (none picked = all)</Text>
      <Flex direction="row" gap="small" wrap="wrap">
        {SOURCES.map((s) => (
          <Button key={s} variant={sources.includes(s) ? 'primary' : 'secondary'} onClick={() => toggleSource(s)}>
            {s}
          </Button>
        ))}
      </Flex>
      <Text format={{ fontWeight: 'bold' }}>Client</Text>
      <Choices
        options={[
          { id: 'all', label: 'All' },
          { id: 'client', label: 'Past clients' },
          { id: 'prospect', label: 'Not clients' },
        ]}
        value={client}
        onPick={setClient}
      />
      <Text format={{ fontWeight: 'bold' }}>ICP fit</Text>
      <Choices
        options={(['all', 'Pass', 'Borderline', 'Questionable'] as IcpFilter[]).map((id) => ({
          id,
          label: id === 'all' ? 'All' : id,
        }))}
        value={icp}
        onPick={setIcp}
      />
      {statuses.length > 1 ? (
        <>
          <Text format={{ fontWeight: 'bold' }}>Status</Text>
          <Choices
            options={[{ id: 'all', label: 'All' }, ...statuses.map((s) => ({ id: s, label: s }))]}
            value={status}
            onPick={setStatus}
          />
        </>
      ) : null}
    </Flex>
  );

  const { query, bar } = useSearchBar(`stage-${stage}`, 'Search by name, company or job title', filters);
  const filtered = filterContacts(contacts, { query, months: time.months, sources, client, icp, status });
  const { visible, more } = useShowAll(filtered);

  return (
    <Flex direction="column" gap="medium">
      <Heading>{COPY[stage].title}</Heading>
      <Text variant="microcopy">
        {filtered.length} contacts {COPY[stage].blurb}
      </Text>
      {bar}
      <ContactList contacts={visible} />
      {more}
    </Flex>
  );
}
