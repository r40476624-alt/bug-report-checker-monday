// Cursor pagination for monday.com items_page / next_items_page.
// Kept separate from the API calls so it can be unit-tested.

export interface Page<T> {
  items: T[];
  cursor: string | null;
}

export interface PaginatedResult<T> {
  items: T[];
  /** True when the board has more items than maxItems. */
  truncated: boolean;
}

export async function collectPages<T>(
  first: () => Promise<Page<T>>,
  next: (cursor: string) => Promise<Page<T>>,
  maxItems: number
): Promise<PaginatedResult<T>> {
  const items: T[] = [];
  let page = await first();
  for (;;) {
    items.push(...page.items);
    if (items.length >= maxItems) {
      return { items: items.slice(0, maxItems), truncated: items.length > maxItems || page.cursor !== null };
    }
    if (!page.cursor) return { items, truncated: false };
    page = await next(page.cursor);
  }
}
