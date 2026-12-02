/**
 * Seeds a HubSpot developer test account with synthetic companies, contacts
 * and deals so the cards have records to sit on. Every person and company is
 * generated from a fixed seed; every email is on example.com.
 *
 *   HUBSPOT_ACCESS_TOKEN=... node scripts/seed-test-data.mjs
 *   node scripts/seed-test-data.mjs --dry-run     # print the records, call nothing
 *
 * The token needs crm.objects.{contacts,companies,deals}.write. Each run adds
 * new records, so use a throwaway test account.
 */

const BASE = 'https://api.hubapi.com';
const DRY_RUN = process.argv.includes('--dry-run');
const TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

// Seeded random so the data is the same on every run (same idea as Faker.seed).
function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = seeded(2026);
const pick = (items) => items[Math.floor(rng() * items.length)];

const FIRST = ['Alana', 'Bram', 'Celia', 'Dorian', 'Edda', 'Fenn', 'Gilda', 'Hollis', 'Ines', 'Jory'];
const LAST = ['Ashdown', 'Brightwater', 'Corran', 'Dunmore', 'Elsworth', 'Faircloth', 'Garrow', 'Hartwell'];
const TITLES = ['VP Marketing', 'Head of Brand', 'Director of Content', 'CMO', 'Marketing Manager', 'Founder'];
const TIERS = ['tier_a', 'tier_a', 'tier_b', 'tier_c', 'tier_d'];
const TYPES = ['client', 'client', 'prospect', 'connector'];

export const COMPANIES = [
  { name: 'Acme Studio', domain: 'acmestudio.example.com', industry: 'MARKETING_AND_ADVERTISING' },
  { name: 'Bramble Foods', domain: 'bramblefoods.example.com', industry: 'FOOD_PRODUCTION' },
  { name: 'Kestrel Bikes', domain: 'kestrelbikes.example.com', industry: 'SPORTING_GOODS' },
  { name: 'Orchard Beauty', domain: 'orchardbeauty.example.com', industry: 'COSMETICS' },
];

export function makeContacts(perCompany = 2) {
  const used = new Set();
  const contacts = [];
  COMPANIES.forEach((company, companyIndex) => {
    for (let i = 0; i < perCompany; i++) {
      let first;
      let last;
      do {
        first = pick(FIRST);
        last = pick(LAST);
      } while (used.has(`${first} ${last}`));
      used.add(`${first} ${last}`);
      contacts.push({
        companyIndex,
        properties: {
          firstname: first,
          lastname: last,
          email: `${first}.${last}@${company.domain}`.toLowerCase(),
          jobtitle: pick(TITLES),
          company: company.name,
          veraops_contact_tier: pick(TIERS),
          veraops_relationship_type: pick(TYPES),
          veraops_cadence_pattern: 'Quarterly, now quiet',
          veraops_digest_outcome: 'Suggested, not reached out yet',
        },
      });
    }
  });
  return contacts;
}

const DEALS = [
  { dealname: 'Brand film', amount: '84000', dealstage: 'closedwon', contactIndex: 0 },
  { dealname: 'Launch campaign', amount: '120000', dealstage: 'contractsent', contactIndex: 2 },
  { dealname: 'Social content series', amount: '45000', dealstage: 'qualifiedtobuy', contactIndex: 5 },
];

async function hubspot(path, body, method = 'POST') {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const raw = await response.text();
  if (!response.ok) throw new Error(`${method} ${path} -> ${response.status}: ${raw}`);
  return raw ? JSON.parse(raw) : {};
}

const create = (object, properties) => hubspot(`/crm/v3/objects/${object}`, { properties });
const associate = (from, fromId, to, toId) =>
  hubspot(`/crm/v4/objects/${from}/${fromId}/associations/default/${to}/${toId}`, undefined, 'PUT');

async function main() {
  const contacts = makeContacts();
  if (DRY_RUN) {
    for (const c of contacts) {
      const p = c.properties;
      console.log(`  ${`${p.firstname} ${p.lastname}`.padEnd(20)} ${p.email.padEnd(42)} ${p.veraops_contact_tier}`);
    }
    console.log(`\nDry run: ${COMPANIES.length} companies, ${contacts.length} contacts, ${DEALS.length} deals.`);
    return;
  }
  if (!TOKEN) {
    console.error('Set HUBSPOT_ACCESS_TOKEN, or pass --dry-run.');
    process.exit(1);
  }
  const companyIds = [];
  for (const company of COMPANIES) {
    companyIds.push((await create('companies', company)).id);
  }
  const contactIds = [];
  for (const contact of contacts) {
    const { id } = await create('contacts', contact.properties);
    contactIds.push(id);
    await associate('contacts', id, 'companies', companyIds[contact.companyIndex]);
  }
  for (const { contactIndex, ...deal } of DEALS) {
    const { id } = await create('deals', { ...deal, pipeline: 'default' });
    await associate('deals', id, 'contacts', contactIds[contactIndex]);
  }
  console.log(`Seeded ${companyIds.length} companies, ${contactIds.length} contacts, ${DEALS.length} deals.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
