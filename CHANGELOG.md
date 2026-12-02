# Changelog

What changed and why. Dates follow the original build in May 2026.

## 2026-05-09 · Project set up
Created the HubSpot developer project on platform 2026.03 with a private app, static auth and
contact, company and deal scopes.

## 2026-05-20 · Contact fields and test data
Added a script that creates the VeraOps property group and its contact fields, and a seed script
for companies, contacts and deals. Both skip or add safely on re-runs. Cards need real records to
sit on, and a test account starts empty.

## 2026-05-21 · Relationship and outreach cards
First cards: the relationship summary in the sidebar and an outreach tab whose drafts open in
HubSpot's own composer. Using the composer meant every send is logged on the contact without the
app holding any sending rights.

## 2026-05-22 · After-actions, signals, intro path, client status, deals
Added the remaining cards. The after-actions card mirrors the three buttons in the digest email,
so a choice made in either place means the same thing to the next digest.

## 2026-05-23 · App page
Added one app page with a side menu: backlog movement, the four relationship stages, referrers,
intro paths, ICP, tier rules and recent deals. The ICP edits were kept in the page's parent so
they survive switching views; saving them was left for the backend.

## After the build · Stopped
Agencies did not take the HubSpot version up enough to justify it, so we stopped before wiring
the backend. The digest kept running by email.

## 2026-12-02 · Public version
Rewrote the project for this repo: synthetic fixtures with fixed seeds and example.com addresses,
one typed `VeraOpsApi` with a mock, shared code moved into an npm workspace package, tier rules
shown as the general rules the digest uses, a fictional ICP archetype, and CI for typecheck,
lint and tests.
