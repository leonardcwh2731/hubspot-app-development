import { Button, DateInput, Flex, Text } from '@hubspot/ui-extensions';
import { INTERVALS, PERIODS, type Interval, type PeriodId, type SimpleDate } from '@veraops/shared/periods';

/** A row of choice buttons where the current one is highlighted. */
export function Choices<T extends string>({
  options,
  value,
  onPick,
}: {
  options: { id: T; label: string }[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <Flex direction="row" gap="small" wrap="wrap">
      {options.map((o) => (
        <Button key={o.id} variant={value === o.id ? 'primary' : 'secondary'} onClick={() => onPick(o.id)}>
          {o.label}
        </Button>
      ))}
    </Flex>
  );
}

const PERIOD_OPTIONS: { id: PeriodId; label: string }[] = [
  ...PERIODS.map((p) => ({ id: p.id as PeriodId, label: p.label })),
  { id: 'custom', label: 'Custom' },
];

/** Period buttons, optional custom date range, and interval buttons. */
export function PeriodPicker({
  name,
  period,
  setPeriod,
  interval,
  setInterval,
  from,
  setFrom,
  to,
  setTo,
}: {
  name: string;
  period: PeriodId;
  setPeriod: (p: PeriodId) => void;
  interval: Interval;
  setInterval: (i: Interval) => void;
  from: SimpleDate | null;
  setFrom: (d: SimpleDate) => void;
  to: SimpleDate | null;
  setTo: (d: SimpleDate) => void;
}) {
  return (
    <Flex direction="column" gap="small">
      <Text format={{ fontWeight: 'bold' }}>Period</Text>
      <Choices options={PERIOD_OPTIONS} value={period} onPick={setPeriod} />
      {period === 'custom' ? (
        <Flex direction="row" gap="medium" wrap="wrap">
          <DateInput
            label="From"
            name={`${name}-from`}
            value={from ?? undefined}
            onChange={(d) => setFrom({ year: d.year, month: d.month, date: d.date })}
          />
          <DateInput
            label="To"
            name={`${name}-to`}
            value={to ?? undefined}
            onChange={(d) => setTo({ year: d.year, month: d.month, date: d.date })}
          />
        </Flex>
      ) : null}
      <Text format={{ fontWeight: 'bold' }}>Interval</Text>
      <Choices options={INTERVALS} value={interval} onPick={setInterval} />
    </Flex>
  );
}
