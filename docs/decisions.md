# Design decisions

## 1. One typed API, fixtures by default

Every card calls `VeraOpsApi`, and `mockApi` answers from seeded fixtures. The HTTP version sits
beside it and is one line to switch on.

- **Why:** the cards could be built, reviewed and shown before the backend routes existed, and the
  demo never depends on a live account.
- **Trade-off:** in the end the switch was never flipped, so the layer carried no production
  traffic. It cost little, and it made stopping cheap: nothing had to be unwired.

## 2. CRM properties first, backend fills the gaps

The relationship card reads custom contact properties with `useCrmProperties` and only falls back
to the backend (or fixture) value when a field is empty.

- **Why:** agencies edit records in HubSpot. If a person fixes a tier or a narrative there, the
  card must show their version, not ours.
- **Trade-off:** two sources for the same field. A backend update does not show until it is
  written to the property, so the property becomes the place to look when the two disagree.

## 3. Drafts open in HubSpot's composer

Draft buttons use `CrmActionButton` with `SEND_EMAIL` and a pre-filled subject and body.

- **Why:** the send happens from the user's connected inbox and is logged on the contact, so the
  team's reporting stays in HubSpot and we never hold sending rights.
- **Trade-off:** we cannot see whether the draft was sent or edited from inside the app. The
  production digest learns that from the sent mailbox instead.

## 4. Shared code as an npm workspace

`@veraops/shared` holds types, fixtures and helpers for cards, pages and settings.

- **Why:** HubSpot builds each extension folder separately and its lint rule blocks parent-folder
  imports. A workspace package is the supported way to share code between them.
- **Trade-off:** one more `package.json` and the install must run from `src/app`, not the repo
  root.

## 5. Eight cards before one customer

The first build shipped every card and ten app views on sample data.

- **Why:** we wanted to show agencies the whole picture in one demo.
- **Trade-off:** this was the real mistake. The demand question (would agencies pay for the
  digest inside HubSpot?) could have been answered with far less, and the answer was no. Next time
  I would test demand first with the email plus a link into each record, then build one or two
  cards end to end.
