import { describe, expect, it } from "vitest";
import { applyViewOnly, subscriptionStatus } from "../src/subscription";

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

describe("applyViewOnly", () => {
  it("blocks posting and explains why for view-only users", () => {
    const s = applyViewOnly(subscriptionStatus(undefined), true);
    expect(s.canWrite).toBe(false);
    expect(s.notice).toContain("view-only");
  });
  it("keeps the trial notice and adds the view-only note", () => {
    const s = applyViewOnly(subscriptionStatus({ ...base, is_trial: true, days_left: 5 }), true);
    expect(s.notice).toBe("Free trial: 5 days left. You have view-only access, so you can see scores but not post checklist updates.");
  });
  it("changes nothing for normal users", () => {
    expect(applyViewOnly(subscriptionStatus(base), false)).toEqual(subscriptionStatus(base));
  });
});
