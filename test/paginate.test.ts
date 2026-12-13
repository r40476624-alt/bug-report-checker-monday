import { describe, expect, it, vi } from "vitest";
import { collectPages, type Page } from "../src/paginate";

const pages: Record<string, Page<number>> = {
  start: { items: [1, 2], cursor: "c1" },
  c1: { items: [3, 4], cursor: "c2" },
  c2: { items: [5], cursor: null },
};

describe("collectPages", () => {
  it("follows cursors until the last page", async () => {
    const next = vi.fn(async (c: string) => pages[c]);
    const res = await collectPages(async () => pages.start, next, 100);
    expect(res).toEqual({ items: [1, 2, 3, 4, 5], truncated: false });
    expect(next).toHaveBeenCalledTimes(2);
  });

  it("stops at maxItems and reports truncation", async () => {
    const next = vi.fn(async (c: string) => pages[c]);
    const res = await collectPages(async () => pages.start, next, 3);
    expect(res).toEqual({ items: [1, 2, 3], truncated: true });
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("is not truncated when the limit lands exactly on the last page", async () => {
    const res = await collectPages(async () => pages.start, async (c) => pages[c], 5);
    expect(res).toEqual({ items: [1, 2, 3, 4, 5], truncated: false });
  });

  it("handles an empty board", async () => {
    const res = await collectPages(async () => ({ items: [], cursor: null }), async () => pages.c2, 10);
    expect(res).toEqual({ items: [], truncated: false });
  });
});
