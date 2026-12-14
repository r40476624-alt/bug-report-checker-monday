# Ramsey Apps — context for new projects

_Written 14 Dec 2026 so a new chat can pick up without re-asking. Keep it updated._

## Who / constraints

- Narasimharao Nekkadapu, individual (not a company), India, trading as **Ramsey Apps**. PAN as tax ID; full Indian address is on the public site. Not GST-registered yet (revisit near ₹20 lakh/year total).
- Entry-level software engineer: back end, APIs, data, QA, DevOps. About **2 hours a day**, from home.
- **No calls, no going out, no freelancing, avoid legally risky areas** (e.g. scraping). He decides tax/legal matters; Claude leads the rest.
- Sells to US/global customers through **marketplaces that bill customers and pay out to India**, so no sales calls are needed.
- GitHub: `r40476624-alt`. Email/support: r40476624@gmail.com. Mac (Apple silicon).

## Products so far

| # | Product | Marketplace | Status (14 Dec 2026) | Repo |
|---|---|---|---|---|
| 1 | Bug Report Checker for Jira (Atlassian Forge) | Atlassian Marketplace, payouts to SBI | Submitted, awaiting approval | `r40476624-alt/bug-checker` (private) |
| 2 | Bug Report Checker for monday.com (item + board view, client-side) | monday.com marketplace, Payoneer | Submitted 14 Dec, in review | `r40476624-alt/bug-report-checker-monday` (private) |
| — | Public website (product, help, pricing, privacy, terms pages) | GitHub Pages | Live | `r40476624-alt/bug-checker-site` (public): `/` = Jira, `/monday/` = monday |

Core idea of both: score a bug report out of 100 on 7 checks (title, steps, expected, actual, environment, severity, evidence) and ask the reporter for what is missing. Scoring logic: `src/checker.ts` in the monday repo (pure TypeScript, reusable).

## Already ruled out (with reasons)

- Salons (UK, US), Etsy, music teachers, wholesalers: needed calls or selling outside a marketplace.
- More Jira/Confluence micro-apps: crowded with near-identical apps. Bitbucket apps: market too small.
- **Apify Store:** 70,000+ Actors; dev-tool niches already have 5–10 near-copies; demand is mostly scrapers (legal risk).
- **GitHub Marketplace paid apps:** need 100 installs before paid plans.
- Shopify App Store: very crowded; merchants expect live chat support.

## Lessons learned

- Check the marketplace's **AI-generated code policy** first. monday's guide says apps built primarily with no-code or AI-generated "vibe code" are not eligible; we disclosed in the submission. Atlassian has no such policy.
- Check **payout country support** (India) and **who handles tax/billing** before building.
- Test inside the real platform early: two real bugs only showed up there (API response shape; the app counting its own checklist update).
- Review needs: listing graphics at exact sizes, public help/privacy/terms/pricing pages, in-app onboarding, view-only users, rate-limit handling.
- Reusable assets: website template (`bug-checker-site`), privacy/terms wording, listing-graphics script (render HTML to PNG with Playwright).

## Way of working

Claude researches with real stats, picks with breakeven math (time valued at ~₹350/hour), builds, tests, and asks Narasimharao only for key decisions, legal/tax steps, sign-ins, uploads and accepting terms.
