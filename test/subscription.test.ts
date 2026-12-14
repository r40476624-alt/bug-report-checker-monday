import { describe, expect, it } from "vitest";
import { subscriptionStatus } from "../src/subscription";

const base = { plan_id: "seats", is_trial: false, days_left: 30 };

describe("subscriptionStatus", () => {
  it("allows everything when monday passes no subscription (dev account)", () => {
    expect(subscriptionStatus(undefined)).toEqual({ state: "none", canWrite: true, notice: "" });
  });

  it("shows days left during a trial", () => {
    expect(subscriptionStatus({ ...base, is_trial: true, days_left: 9 })).toMatchObject({
      state: "trial",
      canWrite: true,
      notice: "Free trial: 9 days left.",
    });
    expect(subscriptionStatus({ ...base, is_trial: true, days_left: 1 }).notice).toBe("Free trial: 1 day left.");
  });

  it("is silent for an active paid plan", () => {
    expect(subscriptionStatus(base)).toEqual({ state: "active", canWrite: true, notice: "" });
  });

  it("goes read-only when the trial or plan has run out", () => {
    const trial = subscriptionStatus({ ...base, is_trial: true, days_left: 0 });
    expect(trial).toMatchObject({ state: "expired", canWrite: false });
    expect(trial.notice).toContain("free trial has ended");
    expect(subscriptionStatus({ ...base, days_left: -3 }).notice).toContain("subscription has ended");
  });
});
