# Architecture

A HubSpot developer project (platform 2026.03). `hsproject.json` points at `src/`, and everything
HubSpot builds lives under `src/app/`. The app was stopped before its backend link was switched on,
so the cards and pages render from fixtures.

## What is in the project

```mermaid
%%{init: {"htmlLabels": false, "flowchart": {"htmlLabels": false}}}%%
flowchart TB
    APP["The app:<br/>name, logo,<br/>scopes"] --> C["8 cards on<br/>a contact"]
    APP --> PG["App page<br/>10 views"]
    APP --> S["Settings<br/>page"]
    APP --> W["Webhooks<br/>and workflow<br/>(left off)"]
    C -->|"reads"| CRM[("Contact<br/>fields<br/>(HubSpot)")]
    C --> API["One data<br/>link"]
    API --> M["Sample<br/>data"]
    API -.->|"never<br/>switched on"| B["Backend<br/>(VeraOps)"]
    PG --> M
```

| Part | Where | What it is |
|---|---|---|
| The app | `src/app/app-hsmeta.json` | Static auth, contact read/write and company/deal read scopes, allowed fetch hosts |
| Cards | `src/app/cards/` | Eight `*-hsmeta.json` + `.tsx` pairs: four in the record sidebar, four as record tabs |
| App page | `src/app/pages/Pages.tsx` | One routed page with a side menu and ten views |
| Settings | `src/app/settings/` | Workspace ID and which cards to show |
| Webhooks, workflow | `src/app/webhooks/`, `src/app/workflow-actions/` | Contact create/change/delete subscriptions and an after-action workflow step, all inactive |
| Shared code | `src/app/packages/shared/` | Types, seeded fixtures, period and format helpers, tier rules, the `VeraOpsApi` contract and its mock |
| Scripts | `scripts/` | Create the contact properties; seed a test account with synthetic records |

### Sharing code between extensions

HubSpot builds each extension folder on its own, and its ESLint rule `no-parent-imports` blocks a
card from importing `../anything`. The shared code is therefore an npm workspace package,
`@veraops/shared`, with the workspace root at `src/app/package.json`, which is where HubSpot's
build looks for it. Extensions import `@veraops/shared/fixtures` and so on.

## What happens on a click

```mermaid
%%{init: {"htmlLabels": false, "flowchart": {"htmlLabels": false}}}%%
flowchart LR
    U["Team member<br/>clicks a<br/>button"] --> Q{"Which<br/>button?"}
    Q -->|"after-action"| A["Send it to<br/>the backend"]
    A --> N["Next digest<br/>respects it"]
    Q -->|"draft"| D["Open the<br/>composer<br/>(HubSpot)"]
    D --> L["Send is<br/>logged on<br/>the contact"]
    Q -->|"refresh"| R["Ask the<br/>backend to<br/>run again"]
```

- **After-actions** (mark important, do not contact, wrong LinkedIn profile) call
  `api.setAfterAction` / `api.setLinkedInProfile`. In production these would write to the same
  tables the digest email's buttons write to.
- **Drafts** use HubSpot's `CrmActionButton` with `actionType="SEND_EMAIL"` and a pre-filled
  subject and HTML body. We never send mail ourselves from the CRM.
- **Refresh** calls `api.refresh(contactId, what)`; the mock returns a confirmation line.

## Data contract

`ContactIntelligence` (in `packages/shared/types.ts`) is everything the cards show for one
contact. `httpApi` maps each method to one backend route, called with `hubspot.fetch`, which
signs the request so the backend can check it came from this app and which portal sent it:

| Method | Route |
|---|---|
| `getContact(id)` | `GET /contacts/{id}` |
| `refresh(id, what)` | `POST /contacts/{id}/refresh` |
| `setAfterAction(id, action)` | `POST /contacts/{id}/after-action` |
| `setLinkedInProfile(id, slug)` | `POST /contacts/{id}/linkedin` |
| `setClientStatus(id, status)` | `POST /contacts/{id}/client-status` |

The base URL is a placeholder (`https://api.example.com/hubspot`) and is listed in
`permittedUrls.fetch`, which HubSpot requires for any host the app calls.
