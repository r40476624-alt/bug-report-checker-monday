# Bug Report Checker for monday.com (Ramsey Apps)

A client-side monday.com app that scores bug reports out of 100 and asks reporters for
missing details. Two features: an **Item view** (score + checklist + "ask reporter" button)
and a **Board view** (all reports sorted by score).

The plan, breakeven and pricing are in [`docs/PLAN.md`](docs/PLAN.md).

## Layout

| Path | What it is |
|---|---|
| `src/checker.ts` | Scoring rules (pure TypeScript, no monday calls; reusable in the Jira app) |
| `src/collect.ts` | Turns a monday GraphQL item into checker input |
| `src/mondayApi.ts` | Context via `monday-sdk-js`, GraphQL via `SeamlessApiClient` |
| `src/App.tsx` | Item view and board view UI |
| `src/demo.ts` | Sample data for local preview |
| `test/` | Unit tests (Vitest) |
| `docs/` | Plan, listing copy, privacy policy and terms drafts |

## Commands

```bash
npm install
npm test          # unit tests
npm run build     # typecheck + production build into dist/
npm run dev       # local server on port 8301
```

Local preview without monday.com: open `http://localhost:8301/?demo=item` or `?demo=board`.

## Running inside monday.com

1. Create a free developer account at monday.com (Developer Center).
2. Create an app, add an **Item view** feature and a **Board view** feature.
3. OAuth scopes (set on app 13059945): `boards:read`, `assets:read`, `updates:read`, `updates:create` (to post the checklist).
4. During development, point the features at a tunnel to `npm run dev`; for release,
   upload the `dist/` folder as the client-side build (monday code / Developer Center,
   see https://developer.monday.com/apps/docs/quickstart-deploy-your-first-app).
5. Add the views to a test board (for example the monday dev "Bugs queue" template).

## Deploying

- Testing: Developer Center > Features > each view > Deployment > "Client-side code via zip file". Upload a zip of the *contents* of `dist/` (index.html at the root).
- Release: `npx mapps init` once (paste your monday API token when asked; it is saved to `~/.mappsrc`, never in the repo), then `npm run deploy` (builds and pushes `dist/` to monday's CDN for app version 21584246).

## Notes

- `monday-sdk-js` v1 removed `monday.api()`; all GraphQL goes through
  `@mondaydotcomorg/api`'s `SeamlessApiClient`, which needs no token inside monday.
- The board view follows `items_page` cursors and scans up to 500 items per board.
- Custom actions (automation recipes) are being deprecated by monday, so v1 has no backend.
