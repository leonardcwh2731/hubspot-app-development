import { useState } from 'react';
import { monthsFor, periodLabel, type Interval, type PeriodId, type SimpleDate } from '@veraops/shared/periods';
import { PeriodPicker } from './PeriodPicker.tsx';

/** Period + interval state with its picker, used by every page that filters by time. */
export function usePeriod(name: string, initial: PeriodId = 'all-time') {
  const [period, setPeriod] = useState<PeriodId>(initial);
  const [interval, setInterval] = useState<Interval>('monthly');
  const [from, setFrom] = useState<SimpleDate | null>(null);
  const [to, setTo] = useState<SimpleDate | null>(null);

  const picker = (
    <PeriodPicker
      name={name}
      period={period}
      setPeriod={setPeriod}
      interval={interval}
      setInterval={setInterval}
      from={from}
      setFrom={setFrom}
      to={to}
      setTo={setTo}
    />
  );

  return { period, interval, months: monthsFor(period, from, to), label: periodLabel(period), picker };
}
