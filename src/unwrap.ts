// SeamlessApiClient.request resolves with the message monday posts back, which
// wraps the GraphQL data: { data: {...}, requestId, ... }. Some hosts nest it
// once more ({ data: { data: {...} } }). Return the inner GraphQL data either way.
export function unwrapGraphQL<T>(res: unknown): T {
  let cur: unknown = res;
  for (let i = 0; i < 2; i++) {
    if (cur && typeof cur === "object" && "data" in cur) {
      cur = (cur as { data: unknown }).data;
    } else {
      break;
    }
  }
  if (cur == null || typeof cur !== "object") throw new Error("Empty response from monday.com API");
  return cur as T;
}
