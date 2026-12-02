import { AutoGrid, BarChart, Divider, Flex, Heading, LineChart, Text, Tile } from '@hubspot/ui-extensions';
import { money, percent } from '@veraops/shared/format';
import { overviewData } from '@veraops/shared/overview';
import { usePeriod } from './usePeriod.tsx';

/**
 * Overview: how the dormant backlog moved in the chosen period, and the
 * reconnection funnel from suggested contact to closed deal.
 */

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Tile>
      <Flex direction="column" gap="small">
        <Text variant="microcopy">{label}</Text>
        <Heading>{value}</Heading>
        {sub ? <Text variant="microcopy">{sub}</Text> : null}
      </Flex>
    </Tile>
  );
}

export function DashboardPage() {
  const time = usePeriod('overview', 'this-quarter');
  const d = overviewData(time.months, time.interval);
  const net = d.endBacklog - d.startBacklog;
  const f = d.funnel;

  const trendData = d.trend.map((t) => ({ bucket: t.bucket, series: 'Dormant backlog', value: t.backlog }));
  const flowData = d.trend.flatMap((t) => [
    { bucket: t.bucket, flow: 'Went dormant', count: t.dormantIn },
    { bucket: t.bucket, flow: 'Reactivated', count: t.reactivatedOut },
  ]);

  return (
    <Flex direction="column" gap="large">
      <Heading>Overview</Heading>
      <Text variant="microcopy">Demo data. The backend would fill these from the digest.</Text>
      {time.picker}

      <Heading>Dormant backlog</Heading>
      <AutoGrid columnWidth={190} gap="medium" flexible>
        <StatTile label="Net change" value={`${net > 0 ? '+' : ''}${net}`} sub={net < 0 ? 'shrinking' : 'growing'} />
        <StatTile label="New dormant" value={`${d.newDormant}`} sub="went quiet" />
        <StatTile label="Re-dormant" value={`${d.reDormant}`} sub="quiet again" />
        <StatTile label="Reactivated" value={`${d.reactivated}`} sub="back in touch" />
      </AutoGrid>

      <LineChart
        data={trendData}
        axes={{
          x: { field: 'bucket', fieldType: 'category', label: 'Interval' },
          y: { field: 'value', fieldType: 'linear', label: 'Contacts' },
          options: { groupFieldByColor: 'series' },
        }}
        options={{ title: `Dormant backlog · ${time.label}`, showTooltips: true }}
      />
      <BarChart
        data={flowData}
        axes={{
          x: { field: 'bucket', fieldType: 'category', label: 'Interval' },
          y: { field: 'count', fieldType: 'linear', label: 'Contacts' },
          options: { groupFieldByColor: 'flow', colors: { 'Went dormant': 'darkOrange', Reactivated: 'green' } },
        }}
        options={{ title: 'In and out of the backlog', showLegend: true, showTooltips: true }}
      />

      <Divider />
      <Heading>Reconnection funnel</Heading>
      <AutoGrid columnWidth={170} gap="medium" flexible>
        <StatTile label="Suggested" value={`${f.suggested}`} />
        <StatTile label="Reached out" value={`${percent(f.reached, f.suggested)}%`} sub={`${f.reached} of suggested`} />
        <StatTile label="Replied" value={`${percent(f.replied, f.reached)}%`} sub={`${f.replied} of reached`} />
        <StatTile label="Meetings" value={`${percent(f.meetings, f.replied)}%`} sub={`${f.meetings} of replied`} />
        <StatTile label="Deals won" value={money(f.dealValue)} sub={`${f.deals} deals`} />
      </AutoGrid>
    </Flex>
  );
}
