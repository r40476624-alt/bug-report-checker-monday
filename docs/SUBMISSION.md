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

## Public links (live 14 Dec)

- Product page: https://r40476624-alt.github.io/bug-checker-site/monday/
- Help / documentation: https://r40476624-alt.github.io/bug-checker-site/monday/help.html
- Privacy policy: https://r40476624-alt.github.io/bug-checker-site/monday/privacy.html
- Terms of use: https://r40476624-alt.github.io/bug-checker-site/monday/terms.html
- Support: r40476624@gmail.com (reply within 2 business days, as monday's listing terms expect)

## What is ready (Claude)

- App: item view + board view, monday Vibe components, light/dark/black themes.
- Subscription handling: trial days-left notice; read-only with upgrade message if a lapsed subscription reaches the app (monday blocks view apps itself when a plan ends).
- Permissions limited to `boards:read`, `assets:read`, `updates:read`, `updates:create`.
- Listing copy: `LISTING.md`. Help page text: `HELP.md`. Screenshots: `screens/`.
- Privacy policy and terms drafts: `PRIVACY_DRAFT.md`, `TERMS_DRAFT.md`.

## Remaining review-checklist steps (Developer Center)

- (Done 14 Dec) App icon uploaded; short description set (54 chars).
- (Done 14 Dec) Onboarding starting point: Bug Report Quality (board view).
- (Done 14 Dec) Retested in monday: onboarding guide shows and stays closed after dismissing; How to use opens the help page; scores correct.
- Promote v1 to live, then Distribute → Share app → Publish to get the `auth.monday.com` install link for the form.
- Full app URL from the Basic Information tab goes in the form.
- Uninstall and reinstall once to confirm the experience is the same.

## What only Narasimharao can do

1. **Check the published privacy policy and terms** (links above). They use the same address as your Jira site and "laws of India" as governing law; tell Claude if either should change.
2. (Done) Public URLs, in `monday/` on `bug-checker-site`.
3. **Pricing** (working plan, can still change): seat-based, 14-day trial (required for seat-based apps), prices per seat bucket in USD.
4. **Release upload with your API token**: `npx mapps init` (paste token), then `npm run deploy`.
5. **Submit** the form in Developer Center → Distribute, choosing monday's Monetization as the pricing model, with the note above.
6. After submission: create/connect **Payoneer**, register as **vendor** (email from Zip), answer the review board items.

## Timeline

monday's review team gives a first response within 72 business hours; total length depends on
how fast flagged items are fixed. Developers on the community forum report weeks to two months.
