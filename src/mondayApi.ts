// Runs inside the monday.com iframe. monday-sdk-js (v1) handles context and UI
// actions; GraphQL goes through SeamlessApiClient, which authenticates as the
// current user. No backend, no stored tokens.
import mondaySdk from "monday-sdk-js";
import { SeamlessApiClient } from "@mondaydotcomorg/api";
import type { MondayItem } from "./collect";
import { DEMO_ITEMS, demoMode } from "./demo";
import { collectPages, type Page, type PaginatedResult } from "./paginate";
import { unwrapGraphQL } from "./unwrap";
import type { AppSubscription } from "./subscription";
import { withRetry } from "./retry";

export const HELP_URL = "https://r40476624-alt.github.io/bug-checker-site/monday/help.html";

export function openHelp(): void {
  if (demoMode()) {
    window.open(HELP_URL, "_blank", "noopener");
    return;
  }
  void monday.execute("openLinkInTab", { url: HELP_URL });
}

/** Tells monday the user got value (required by marketplace review). */
export function reportValueCreated(): void {
  if (demoMode()) return;
  void monday.execute("valueCreatedForUser").catch(() => undefined);
}

export const monday = mondaySdk();
const api = new SeamlessApiClient();

export interface AppContext {
  itemId?: number | string;
  boardId?: number | string;
  boardIds?: Array<number | string>;
  instanceType?: string; // "item_view" | "board_view" | ...
  theme?: string;
  user?: { isViewOnly?: boolean; isGuest?: boolean; isAdmin?: boolean };
  /** Present once the app is monetized; absent in a development account. */
  subscription?: AppSubscription;
}

const ITEM_FIELDS = `
  id
  name
  assets { id }
  column_values { id type text value column { title } }
  updates(limit: 10) { id text_body }
`;

async function gql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  // Throws SeamlessApiClientError on GraphQL errors (default error policy).
  // Inside monday the client resolves with { data: <GraphQL data>, ... }, despite its type.
  return unwrapGraphQL<T>(await withRetry(() => api.request<unknown>(query, variables)));
}

export async function getContext(): Promise<AppContext> {
  const demo = demoMode();
  const theme = new URLSearchParams(window.location.search).get("theme") ?? "light";
  const subscription = new URLSearchParams(window.location.search).has("trial")
    ? { plan_id: "trial", is_trial: true, days_left: 11 }
    : undefined;
  if (demo === "item") return { itemId: DEMO_ITEMS[1].id, instanceType: "item_view", theme, subscription };
  if (demo === "board") return { boardId: "demo", instanceType: "board_view", theme, subscription };
  const res = (await monday.get("context")) as { data: AppContext };
  return res.data;
}

export async function fetchItem(itemId: string | number): Promise<MondayItem | null> {
  if (demoMode()) return DEMO_ITEMS.find((i) => i.id === String(itemId)) ?? null;
  const data = await gql<{ items: MondayItem[] }>(
    `query ($ids: [ID!]) { items(ids: $ids) { ${ITEM_FIELDS} } }`,
    { ids: [String(itemId)] }
  );
  return data.items[0] ?? null;
}

/** Most boards fit in one or two pages; cap the scan so big boards stay fast. */
export const BOARD_ITEM_LIMIT = 500;
const PAGE_SIZE = 100;

/** A board's items, following cursors up to BOARD_ITEM_LIMIT. */
export async function fetchBoardItems(boardId: string | number): Promise<PaginatedResult<MondayItem>> {
  if (demoMode()) return { items: DEMO_ITEMS, truncated: false };
  return collectPages<MondayItem>(
    async () => {
      const data = await gql<{ boards: Array<{ items_page: Page<MondayItem> }> }>(
        `query ($ids: [ID!], $limit: Int!) { boards(ids: $ids) { items_page(limit: $limit) { cursor items { ${ITEM_FIELDS} } } } }`,
        { ids: [String(boardId)], limit: PAGE_SIZE }
      );
      return data.boards[0]?.items_page ?? { items: [], cursor: null };
    },
    async (cursor) => {
      const data = await gql<{ next_items_page: Page<MondayItem> }>(
        `query ($cursor: String!, $limit: Int!) { next_items_page(cursor: $cursor, limit: $limit) { cursor items { ${ITEM_FIELDS} } } }`,
        { cursor, limit: PAGE_SIZE }
      );
      return data.next_items_page;
    },
    BOARD_ITEM_LIMIT
  );
}

export async function postUpdate(itemId: string | number, body: string): Promise<void> {
  if (demoMode()) return;
  await gql(`mutation ($itemId: ID!, $body: String!) { create_update(item_id: $itemId, body: $body) { id } }`, {
    itemId: String(itemId),
    body,
  });
}
