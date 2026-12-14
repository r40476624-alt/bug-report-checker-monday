import { describe, expect, it, vi } from "vitest";
import { isRetryable, withRetry } from "../src/retry";

const noSleep = async () => {};

describe("withRetry", () => {
  it("retries rate-limit errors and then succeeds", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error("Complexity budget exhausted"))
      .mockRejectedValueOnce(new Error("HTTP 429"))
      .mockResolvedValue("ok");
    await expect(withRetry(fn, [1, 1, 1], noSleep)).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("does not retry other errors", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("Item not found"));
    await expect(withRetry(fn, [1, 1], noSleep)).rejects.toThrow("Item not found");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("gives up after the last delay", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("rate limit exceeded"));
    await expect(withRetry(fn, [1, 1], noSleep)).rejects.toThrow("rate limit");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("classifies messages", () => {
    expect(isRetryable(new Error("Too Many Requests"))).toBe(true);
    expect(isRetryable(new Error("Permission denied"))).toBe(false);
  });
});
