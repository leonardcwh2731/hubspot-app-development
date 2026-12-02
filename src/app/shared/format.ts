/** Formatting helpers shared by cards and pages. Pure functions, no imports. */

/** Splits a HubSpot multi-select value (";"-separated) into trimmed parts. */
export function splitMulti(value: string | null | undefined): string[] {
  return value ? value.split(';').map((part) => part.trim()).filter(Boolean) : [];
}

/** Turns `do_not_contact` into `Do Not Contact`. Empty becomes an em dash. */
export function humanize(value: string | null | undefined): string {
  if (!value || !value.trim()) {
    return '—';
  }
  return value
    .replace(/[_;]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/** The CRM value when it is set, otherwise the fixture value. */
export function orFixture(value: string | null | undefined, fixture: string): string {
  return value && value.trim() ? value : fixture;
}

/** 12345 -> "12,345". */
export function withCommas(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 84000 -> "$84K", 1250000 -> "$1.3M". */
export function money(n: number): string {
  if (n >= 1_000_000) {
    return `$${(n / 1_000_000).toFixed(1)}M`;
  }
  if (n >= 1_000) {
    return `$${Math.round(n / 1_000)}K`;
  }
  return `$${n}`;
}

/** Share as a whole percent; 0 when the denominator is 0. */
export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export type TagVariant = 'default' | 'info' | 'warning' | 'success' | 'error';

/** Colour for a relationship type tag. */
export function relationshipVariant(type: string): TagVariant {
  const t = type.toLowerCase();
  if (t.includes('client')) return 'success';
  if (t.includes('prospect')) return 'warning';
  if (t.includes('connector')) return 'info';
  return 'default';
}
