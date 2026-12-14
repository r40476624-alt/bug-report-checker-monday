# Marketplace submission — Bug Report Checker (app ID 13059945)

## Note to the review team (paste into the submission form)

> This app was built with AI-assisted coding ("vibe coding"). I chose the product and
> scoring rules, reviewed and tested the code (24 unit tests, tested on a monday board),
> own the repository and will maintain and support it myself. The same idea is already
> submitted as a paid Jira app on the Atlassian Marketplace.
>
> Does an app built this way fall under the rule, or is the rule aimed at apps generated
> end to end from a prompt and submitted as generated? If there is something specific your
> reviewers look for (code ownership, tests, documentation, support), I'd be glad to know.

## What is ready (Claude)

- App: item view + board view, monday Vibe components, light/dark/black themes.
- Subscription handling: trial days-left notice; read-only with upgrade message if a lapsed subscription reaches the app (monday blocks view apps itself when a plan ends).
- Permissions limited to `boards:read`, `assets:read`, `updates:read`, `updates:create`.
- Listing copy: `LISTING.md`. Help page text: `HELP.md`. Screenshots: `screens/`.
- Privacy policy and terms drafts: `PRIVACY_DRAFT.md`, `TERMS_DRAFT.md`.

## What only Narasimharao can do

1. **Approve privacy policy and terms**, fill in your address and the governing-law clause.
2. **Public URLs** for the help page, privacy policy and terms (the listing needs links). Option: add them to your public `bug-checker-site` GitHub Pages site. Your call.
3. **Approve pricing**: seat-based, 14-day trial (required for seat-based apps), prices per seat bucket in USD.
4. **Release upload with your API token**: `npx mapps init` (paste token), then `npm run deploy`.
5. **Submit** the form in Developer Center → Distribute, choosing monday's Monetization as the pricing model, with the note above.
6. After submission: create/connect **Payoneer**, register as **vendor** (email from Zip), answer the review board items.

## Timeline

monday's review team gives a first response within 72 business hours; total length depends on
how fast flagged items are fixed. Developers on the community forum report weeks to two months.
