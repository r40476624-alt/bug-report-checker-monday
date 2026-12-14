# Ramsey Apps — Project 2 decision: Bug Report Checker for monday.com

_Decided 13 Dec 2026._

## Decision

Build a paid **monday.com marketplace app** that scores bug reports on monday boards
(including monday dev) and asks the reporter for missing details. It is the same idea as
the Jira app, rebuilt for a different marketplace, so the rules and listing copy carry over.

## Why this, and not the others

| Option | Finds customers without calls? | Pays out to India? | Crowding | Verdict |
|---|---|---|---|---|
| **monday.com marketplace** | Yes: in-product marketplace, monday bills the customer | Yes: Payoneer, monthly invoice | ~900 apps for 250K+ customers | **Chosen** |
| Apify Store | Yes | Yes: Wise/PayPal/SWIFT | 70,000+ Actors; dev-tool niches (OpenAPI, security headers) already have 5–10 near-identical Actors; demand concentrated in scrapers (legal grey zone) | No |
| GitHub Marketplace | Yes | Yes | Paid plans need a verified org with a domain **and 100 installs first** | No (slow) |
| Shopify App Store | Yes | Yes | Very crowded; merchants expect live chat support | No |
| More Jira/Confluence, Bitbucket | — | — | Ruled out earlier | No |

Key facts (checked Dec 2026):
- monday.com: 250K+ customers, 900+ marketplace apps, built-in billing that handles renewals, tax and refunds.
- Developer keeps **100% of revenue until $200,000 lifetime**, then 85%.
- Payouts through Payoneer; vendors invoice monthly. Individuals/sole proprietors can register with their tax ID.
- monday code hosting is free for now (up to 5 apps). This app needs no server at all: it runs in the browser inside monday.
- Custom actions (automation recipes) are being deprecated, so v1 avoids them.

## Breakeven

Assumptions (adjust if wrong): your time is valued at ₹350/hour (about an entry-level
₹6–7 LPA salary); $1 ≈ ₹88.

| Item | Estimate |
|---|---|
| Cash cost | ≈ ₹0 (free developer account, no hosting, no domain needed). Only Payoneer withdrawal/FX fees. |
| Remaining build time | 25–35 h (real-board testing, Vibe UI polish, listing, review fixes) ≈ 3 weeks at 2 h/day |
| Value of that time | 35 h × ₹350 ≈ ₹12,250 ≈ **$140** |
| Ongoing upkeep | ~2 h/week ≈ ₹3,000/month ≈ **$35/month** |
| Starting price (hypothesis) | $9/month for small accounts, higher seat tiers above |
| Breakeven | **4 paying accounts** cover upkeep; **~6 paying accounts for 6 months** repay the build |

Note: customers can cancel within 30 days for an automatic refund, so count a sale only after 30 days.

**Kill rule:** if 90 days after listing there are fewer than 100 installs or fewer than
3 paying accounts, stop adding features and keep it running only if upkeep stays under 1 h/week.

## Proposed pricing (seat-based, needs your approval)

| Seats on the monday account | Price / month |
|---|---|
| up to 10 | $9 |
| 11–25 | $19 |
| 26–50 | $39 |
| 51–100 | $69 |
| 100+ | $99 |

With a 14-day free trial. Pricing versions are reviewed by monday within 72 business hours.

## Roadmap

1. **Done:** scoring rules + tests, item view, board view with pagination (up to 500 items), demo mode, listing, privacy and terms drafts.
2. **Done (13 Dec):** developer account, app "Bug Report Checker" (app ID 13059945, version 21584246), item view + board view features, OAuth scopes `boards:read`, `assets:read`, `updates:read`, `updates:create`.
3. **Done (13 Dec): tested inside monday** on board "Bugs (Bug Report Checker test)" (ID 18444020214): board view lists 5 items sorted by score and opens item cards; item view scores 65/100 with the right gaps; "Ask reporter" posts the checklist as an update. Found and fixed one bug (API response unwrap).
4. **Done (13 Dec): competitor check** on the public marketplace. "bug report" → 3 apps, none score report quality (Capture by SaaSJet = screenshot capture, 51 installs; Advanced Velocity Chart; TestBoard = test cases, 14). "ticket quality" → 0. "checklist" → 24 checklist/form apps; nearest idea is **Required Columns** (117 installs: forces columns to be filled, does not judge content). Typical install counts are tens to a few thousand, so the 100-installs-in-90-days kill rule is realistic, not easy.
5. Switch UI components to monday's Vibe design system (review checks UI consistency).
6. Seat-based plan gating + trial handling.
7. Submit: listing, privacy policy, terms, support email. Then register as vendor + Payoneer.
8. v1.1: per-board settings (custom rules, weights, minimum score), automatic check through monday workflows.

5. **Done (14 Dec):** Vibe design system UI, light/dark/black themes, trial notice + read-only when a subscription has ended. Retested in monday: board view (avg 43, 1 ready) and item view (65/100). Fixed: app's own checklist update was counted as report content; long item names overlapped.
6. **Done (14 Dec): submitted to the monday marketplace.** Version 1 promoted to live; listing, graphics, help/pricing/privacy/terms pages, monday monetization (seat-based, 14-day trial), AI-coding note in Additional Comments.
7. **Waiting:** monday's first reply (within 72 business hours) on a review board; fix flagged items; then pricing setup, Payoneer and vendor registration (email from Zip).

## Risk found 13 Dec: monday's AI-code rule

monday's submission guide says: new apps built primarily with no-code platforms or AI-generated "vibe code" are not eligible for marketplace approval. It does not define where the line is, and no monday staff answer exists on the community thread asking exactly this. This app was written largely by an AI assistant under Narasimharao's direction.

Plan: (1) Narasimharao reads and owns the code (about 600 lines) and makes the next changes himself; (2) ask monday's app team in writing, describing honestly how it was built, before spending more hours on review-only work (Vibe UI, monetization). If the answer is no, the scoring core is reusable in the Jira app and the hours lost are about 6.

## Seller details (decided 13 Dec 2026)

- Seller: **Narasimharao Nekkadapu, an individual** (not a company), trading as **Ramsey Apps**.
- Sold from **India** to customers worldwide through the monday.com marketplace.
- Vendor form: legal name = your own name; display name = Ramsey Apps; tax ID = **PAN**; full Indian address.
- US tax form: W-8BEN (individual), PAN as the foreign tax ID. Payouts via Payoneer to your bank.
- GST: not registered for now; revisit when total Atlassian + monday income nears ₹20 lakh a year, or earlier if your CA recommends a GSTIN for zero-rated export invoices.
- Monthly invoice to monday in your name, trading as Ramsey Apps, with PAN.

## Still open for you

1. **Privacy policy and terms:** drafts in `PRIVACY_DRAFT.md` and `TERMS_DRAFT.md`. Review before publishing.
2. **Pricing** above.
3. Create the empty private GitHub repo `bug-report-checker-monday` so the code can be pushed.
