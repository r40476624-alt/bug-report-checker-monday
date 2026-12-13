import { describe, expect, it } from "vitest";
import { unwrapGraphQL } from "../src/unwrap";

const gql = { boards: [{ id: "1" }] };

describe("unwrapGraphQL", () => {
  it("unwraps the monday message shape { data: <graphql data> }", () => {
    expect(unwrapGraphQL({ data: gql, requestId: "x" })).toEqual(gql);
  });

  it("unwraps a doubly nested { data: { data: ... } }", () => {
    expect(unwrapGraphQL({ data: { data: gql, account_id: 1 } })).toEqual(gql);
  });

  it("does not unwrap a GraphQL field that happens to be called data twice", () => {
    expect(unwrapGraphQL({ data: { data: { data: "x" } } })).toEqual({ data: "x" });
  });

  it("throws on an empty response", () => {
    expect(() => unwrapGraphQL({ data: null })).toThrow("Empty response");
    expect(() => unwrapGraphQL(undefined)).toThrow("Empty response");
  });
});
