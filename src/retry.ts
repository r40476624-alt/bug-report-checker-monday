// Retries monday API calls that hit rate or complexity limits.

const RETRYABLE = /429|rate ?limit|complexity|too many requests|maxConcurrency|timeout/i;

export function isRetryable(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return RETRYABLE.test(msg);
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  delaysMs: number[] = [1000, 3000, 8000],
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms))
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= delaysMs.length || !isRetryable(err)) throw err;
      await sleep(delaysMs[attempt]);
    }
  }
}
