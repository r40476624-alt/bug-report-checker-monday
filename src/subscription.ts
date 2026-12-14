// Reads the app subscription monday passes in the SDK context.
// For view apps monday itself blocks the view once a subscription ends; this
// adds the in-app trial notice and a read-only fallback if a lapsed
// subscription still reaches the app.

export interface AppSubscription {
  billing_period?: "yearly" | "monthly";
  days_left: number;
  is_trial: boolean;
  max_units?: number | null;
  plan_id: string;
  pricing_version?: number;
  renewal_date?: string;
}

export type SubscriptionState = "none" | "trial" | "active" | "expired";

export interface SubscriptionStatus {
  state: SubscriptionState;
  /** Whether paid actions (posting updates) are allowed. */
  canWrite: boolean;
  /** Short notice to show, or empty for none. */
  notice: string;
}

/** View-only users can read scores but monday won't let them post updates. */
export function applyViewOnly(status: SubscriptionStatus, isViewOnly?: boolean): SubscriptionStatus {
  if (!isViewOnly) return status;
  const note = "You have view-only access, so you can see scores but not post checklist updates.";
  return { ...status, canWrite: false, notice: status.notice ? `${status.notice} ${note}` : note };
}

export function subscriptionStatus(sub?: AppSubscription | null): SubscriptionStatus {
  // No subscription in context: development account or monday handles access.
  if (!sub) return { state: "none", canWrite: true, notice: "" };

  const days = Math.max(0, Math.floor(sub.days_left ?? 0));
  if (days <= 0) {
    return {
      state: "expired",
      canWrite: false,
      notice: sub.is_trial
        ? "Your free trial has ended. Upgrade Bug Report Checker from the Installed apps page to keep posting checklists."
        : "Your subscription has ended. Renew Bug Report Checker from the Installed apps page to keep posting checklists.",
    };
  }
  if (sub.is_trial) {
    return {
      state: "trial",
      canWrite: true,
      notice: `Free trial: ${days} day${days === 1 ? "" : "s"} left.`,
    };
  }
  return { state: "active", canWrite: true, notice: "" };
}
