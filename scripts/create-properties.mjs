/**
 * Creates the "VeraOps" contact property group and the custom properties the
 * cards read. Safe to re-run: anything that already exists is skipped.
 *
 *   HUBSPOT_ACCESS_TOKEN=... node scripts/create-properties.mjs
 *   node scripts/create-properties.mjs --dry-run      # print, call nothing
 *
 * The token needs crm.schemas.contacts.write. Use a developer test account.
 */

const BASE = 'https://api.hubapi.com';
const DRY_RUN = process.argv.includes('--dry-run');
const TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

const GROUP = { name: 'veraops', label: 'VeraOps' };

/** Enumeration options from plain labels: "Tier A" -> value "tier_a". */
function options(labels) {
  return labels.map((label, displayOrder) => ({
    label,
    value: label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    displayOrder,
  }));
}

const text = (name, label) => ({ name, label, type: 'string', fieldType: 'text' });
const longText = (name, label) => ({ name, label, type: 'string', fieldType: 'textarea' });
const number = (name, label) => ({ name, label, type: 'number', fieldType: 'number' });

export const PROPERTIES = [
  {
    name: 'veraops_relationship_type',
    label: 'Relationship type',
    type: 'enumeration',
    fieldType: 'checkbox',
    options: options(['Client', 'Prospect', 'Connector']),
  },
  {
    name: 'veraops_contact_tier',
    label: 'Contact tier',
    type: 'enumeration',
    fieldType: 'select',
    options: options(['Tier A', 'Tier B', 'Tier C', 'Tier D', 'Tier E']),
  },
  longText('veraops_relationship_narrative', 'Relationship narrative'),
  text('veraops_tone_classification', 'Tone'),
  text('veraops_cadence_pattern', 'Cadence'),
  text('veraops_initiation_ratio', 'Who starts the conversation'),
  longText('veraops_conversation_topics', 'Conversation topics'),
  longText('veraops_unfinished_threads', 'Unfinished threads'),
  text('veraops_referrer_name', 'Referred by'),
  number('veraops_connection_count', 'LinkedIn connections'),
  number('veraops_follower_count', 'LinkedIn followers'),
  text('veraops_digest_suggested_date', 'Last suggested in a digest'),
  text('veraops_digest_outcome', 'Digest outcome'),
];

async function post(path, body) {
  const response = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { ok: response.ok, status: response.status, text: await response.text() };
}

/** 2xx = created, 409 = already there, anything else stops the run. */
async function create(kind, label, path, body) {
  if (DRY_RUN) {
    console.log(`  ${kind.padEnd(8)} would create ${label}`);
    return 'created';
  }
  const result = await post(path, body);
  if (result.ok) {
    console.log(`  ${kind.padEnd(8)} created ${label}`);
    return 'created';
  }
  if (result.status === 409) {
    console.log(`  ${kind.padEnd(8)} exists  ${label}`);
    return 'exists';
  }
  throw new Error(`${kind} ${label} failed (${result.status}): ${result.text}`);
}

async function main() {
  if (!TOKEN && !DRY_RUN) {
    console.error('Set HUBSPOT_ACCESS_TOKEN, or pass --dry-run.');
    process.exit(1);
  }
  await create('group', GROUP.label, '/crm/v3/properties/contacts/groups', GROUP);
  const results = [];
  for (const property of PROPERTIES) {
    results.push(
      await create('property', property.label, '/crm/v3/properties/contacts', { ...property, groupName: GROUP.name }),
    );
  }
  const created = results.filter((r) => r === 'created').length;
  console.log(`\nDone: ${created} created, ${results.length - created} already existed.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
