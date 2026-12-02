# HubSpot App: Relationship Digest inside the CRM, built and then stopped

> Part of Relationship Digest, a system I built and run in production for B2B creative agencies. See the [hub repo](https://github.com/leonardcwh2731/relationship-digest).

> **Status: stopped experiment (May 2026).** I built this HubSpot app so agencies that live in
> HubSpot could see Relationship Digest on their contacts. It did not get enough traction for
> that service, so we stopped it. The code is kept here as a working HubSpot project that renders
> from sample data.

## The problem

Relationship Digest emails an agency founder three dormant contacts a day, with the context and a
drafted email. Some agencies run their whole pipeline in HubSpot, and asked to see that context
where they already work, without switching to an email or a separate dashboard. The bet was that
putting the digest inside the CRM would make it part of the team's daily routine.

## What this does

- **Adds eight cards** to every HubSpot contact: relationship summary, signals, outreach drafts,
  after-actions, client status, warm intro path, deal analysis and similar relationships.
- **Opens drafts** in HubSpot's own email composer, so a send is logged on the record like any
  other HubSpot email.
- **Sends after-actions back** (mark important, do not contact, wrong LinkedIn profile) through one
  typed API, the same choices the digest email offers.
- **Adds an app page** with ten views: backlog movement, the four relationship stages, referrers,
  intro paths, ICP, tier rules and recent deals.
- **Creates the CRM fields** the cards read, and seeds a test account with synthetic records.

## How it works

```mermaid
%%{init: {"htmlLabels": false, "flowchart": {"htmlLabels": false}}}%%
flowchart LR
    DIG["Relationship<br/>Digest<br/>(VeraOps)"] -->|"saves<br/>fields"| CRM[("Contact<br/>record<br/>(HubSpot)")]
    CRM --> CARDS["Cards on<br/>the contact"]
    DIG -->|"signals,<br/>paths"| CARDS
    DIG --> PAGE["App page:<br/>backlog and<br/>funnel"]
    CARDS --> TEAM["Agency team"]
    PAGE --> TEAM
    TEAM -->|"mark or<br/>fix"| DIG
    TEAM -->|"pick a<br/>draft"| MAIL["Send from<br/>HubSpot"]
```

1. **Saves fields.** Relationship Digest writes its findings (relationship type, tier, narrative,
   cadence, open threads, last suggestion) into custom contact properties.
   `scripts/create-properties.mjs` creates those fields.
2. **Cards on the contact.** Each card reads the CRM fields first and asks the VeraOps backend for
   the rest: signals, intro paths, benchmarks. CRM values always win.
3. **App page.** One page with a side menu shows how the dormant backlog moved, the reconnection
   funnel, and the four stages a contact passes through: new dormant, backlog, re-dormant,
   reactivated.
4. **Mark or fix.** After-actions go back to the backend so the next digest respects them.
5. **Send from HubSpot.** Draft buttons open HubSpot's composer with subject and body filled in.

In this repo every card talks to `VeraOpsApi`, and the default answer comes from fixtures in
`src/app/packages/shared`. The HTTP adapter (`cards/veraopsHttpApi.ts`) shows the real calls
through `hubspot.fetch`; it was never switched on, because the experiment stopped first. Webhooks
and the workflow step are configured but left inactive for the same reason.

More detail: [docs/architecture.md](docs/architecture.md).

## Results in production

None to report, and that is the result. The app was built over about two weeks in May 2026 and
ran on sample data in our own HubSpot account. Agencies did not take it up enough to justify a
HubSpot version of the service, so we stopped before wiring the backend. The digest itself kept
running by email, and CRM work continued in the Attio app, which a client agency uses (see the
hub repo). What I took from it is in [CHANGELOG.md](CHANGELOG.md) and
[docs/decisions.md](docs/decisions.md).

## Run it

Check it locally (Node 22, no HubSpot account needed):

```bash
cd src/app
npm ci
npm run typecheck   # tsc --noEmit for cards, pages, settings and the shared package
npm run lint        # HubSpot's UI-extension ESLint rules
npm test            # 13 tests on the shared logic
cd ../..
node scripts/seed-test-data.mjs --dry-run
```

Sample dry-run output:

```text
  Edda Corran          edda.corran@acmestudio.example.com         tier_c
  Celia Faircloth      celia.faircloth@acmestudio.example.com     tier_a
  Alana Elsworth       alana.elsworth@bramblefoods.example.com    tier_a
  ...
Dry run: 4 companies, 8 contacts, 3 deals.
```

Upload it to a HubSpot developer test account:

```bash
npm install -g @hubspot/cli
hs account auth                     # sign in to your developer test account
hs project upload                   # build and deploy the project
hs project dev                      # optional: live reload while you edit
HUBSPOT_ACCESS_TOKEN=... node scripts/create-properties.mjs
HUBSPOT_ACCESS_TOKEN=... node scripts/seed-test-data.mjs
```

Then open any seeded contact: the cards appear in the sidebar and the middle tabs, and the app
page is under the app's menu.

## Design decisions

- **One API, mock by default.** Every card calls a typed `VeraOpsApi`; fixtures answer until a
  backend does. The cost is a layer that did nothing in production. ([1](docs/decisions.md#1-one-typed-api-fixtures-by-default))
- **CRM fields win over the backend.** Anything the team edits in HubSpot shows as-is; the backend
  only fills blanks. The cost is two sources to reason about. ([2](docs/decisions.md#2-crm-properties-first-backend-fills-the-gaps))
- **Send through HubSpot's composer, not our own mail.** Sends are logged on the record like any
  HubSpot email; the cost is no say over tracking. ([3](docs/decisions.md#3-drafts-open-in-hubspots-composer))

## What I'd do next

- Before building, test demand with a cheaper version: the digest email plus a link into each
  HubSpot record. Five card mock-ups would have told us the same thing.
- If it came back, start with two cards (relationship and after-actions), wired to the backend
  end to end, instead of eight on sample data.

## Stack

- **Built with:** HubSpot developer platform (projects, platform 2026.03): UI extensions in React
  18 and TypeScript, app cards, an app page, a settings page, webhooks and a workflow action
  config; HubSpot CRM properties API (v3) and associations API (v4); `hubspot.fetch` to the
  VeraOps backend API (Relationship Digest).
- **Tooling:** npm workspaces (shared code across extensions), HubSpot's ESLint config, Node's
  built-in test runner, GitHub Actions, gitleaks.
