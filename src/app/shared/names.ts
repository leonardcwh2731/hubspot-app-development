/**
 * Fake name and company pools for the fixtures. Every person and company here
 * is invented; email addresses are always on example.com.
 */
export const FIRST_NAMES = [
  'Alana', 'Bram', 'Celia', 'Dorian', 'Edda', 'Fenn', 'Gilda', 'Hollis',
  'Ines', 'Jory', 'Kaia', 'Lorne', 'Mirela', 'Nico', 'Oona', 'Pell',
  'Quilla', 'Rhett', 'Selma', 'Tobin', 'Ulla', 'Vaughn', 'Wren', 'Yael',
] as const;

export const LAST_NAMES = [
  'Ashdown', 'Brightwater', 'Corran', 'Dunmore', 'Elsworth', 'Faircloth',
  'Garrow', 'Hartwell', 'Ibbotson', 'Jessop', 'Kilbride', 'Lockridge',
  'Marlowe', 'Northey', 'Oakhurst', 'Pellow', 'Quarrie', 'Redfern',
  'Stroud', 'Thackery', 'Underhill', 'Vantress', 'Whitcombe', 'Yardley',
] as const;

export const COMPANIES = [
  'Acme Studio', 'Bramble Foods', 'Copperline Retail', 'Dovetail Outdoors',
  'Ember & Oak', 'Fernway Health', 'Glasshouse Apparel', 'Harbor Lane Coffee',
  'Inkwell Press', 'Juniper Home', 'Kestrel Bikes', 'Lantern Software',
  'Meadowbrook Linens', 'Northpeak Logistics', 'Orchard Beauty', 'Pinecrest Wellness',
] as const;

export const JOB_TITLES = [
  'VP Marketing', 'Head of Brand', 'Director of Content', 'CMO',
  'Brand Director', 'Head of Social', 'Marketing Manager', 'Founder',
  'Operations Director', 'Head of Partnerships', 'Creative Director', 'COO',
] as const;

/** firstname.lastname@<company-slug>.example.com */
export function fakeEmail(first: string, last: string, company: string): string {
  const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return `${first}.${last}@${slug}.example.com`.toLowerCase();
}
