// Runs inside the monday.com iframe. monday-sdk-js (v1) handles context and UI
// actions; GraphQL goes through SeamlessApiClient, which authenticates as the
// current user. No backend, no stored tokens.
import mondaySdk from "monday-sdk-js";
import { SeamlessApiClient } from "@mondaydotcomorg/api";
import type { MondayItem } from "./collect";
import { DEMO_ITEMS, demoMode } from "./demo";

export const monday = mondaySdk();
const api = new SeamlessApiClient();

export interface AppContext {
  itemId?: number | string;
  boardId?: number | string;
  boardIds?: Array<number | string>;
  instanceType?: string; // "item_view" | "board_view" | ...
  theme?: string;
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
  return api.request<T>(query, variables);
}

export async function getContext(): Promise<AppContext> {
  const demo = demoMode();
  if (demo === "item") return { itemId: DEMO_ITEMS[1].id, instanceType: "item_view" };
  if (demo === "board") return { boardId: "demo", instanceType: "board_view" };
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

/** First page of a board's items (up to 100) for the board view. */
export async function fetchBoardItems(boardId: string | number): Promise<MondayItem[]> {
  if (demoMode()) return DEMO_ITEMS;
  const data = await gql<{ boards: Array<{ items_page: { items: MondayItem[] } }> }>(
    `query ($ids: [ID!]) { boards(ids: $ids) { items_page(limit: 100) { items { ${ITEM_FIELDS} } } } }`,
    { ids: [String(boardId)] }
  );
  return data.boards[0]?.items_page.items ?? [];
}

export async function postUpdate(itemId: string | number, body: string): Promise<void> {
  if (demoMode()) return;
  await gql(`mutation ($itemId: ID!, $body: String!) { create_update(item_id: $itemId, body: $body) { id } }`, {
    itemId: String(itemId),
    body,
  });
}
