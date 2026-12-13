// Sample items for local preview (?demo=item or ?demo=board) and listing screenshots.
import type { MondayItem } from "./collect";

const col = (id: string, type: string, title: string, text: string) => ({ id, type, text, column: { title } });

export const DEMO_ITEMS: MondayItem[] = [
  {
    id: "101",
    name: "Login fails",
    column_values: [
      col("sev", "status", "Severity", ""),
      col("desc", "long_text", "Description", "Can't log in, please fix asap"),
    ],
    updates: [],
    assets: [],
  },
  {
    id: "102",
    name: "Invoice PDF shows wrong currency symbol for EUR accounts",
    column_values: [
      col("sev", "status", "Severity", "Medium"),
      col("desc", "long_text", "Description", "1. Switch account currency to EUR\n2. Open Billing > Invoices\n3. Download the latest invoice\nExpected: amounts shown with €"),
    ],
    updates: [],
    assets: [],
  },
  {
    id: "103",
    name: "Checkout button stays disabled after applying coupon",
    column_values: [
      col("sev", "status", "Severity", "High"),
      col(
        "desc",
        "long_text",
        "Description",
        "Steps to reproduce:\n1. Add any item to the cart\n2. Apply coupon SAVE10\nExpected: Checkout is enabled\nActual: button stays grey\nEnvironment: Chrome 131, Windows 11, staging v2.4.1"
      ),
    ],
    updates: [],
    assets: [{ id: "a1" }],
  },
  {
    id: "104",
    name: "Search returns no results for names with accents",
    column_values: [
      col("sev", "status", "Priority", "Low"),
      col("desc", "long_text", "Description", "Searching 'José' shows nothing but the contact exists. Should return the contact. Seen on iOS app version 5.2."),
    ],
    updates: [],
    assets: [],
  },
];

export function demoMode(): "item" | "board" | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("demo");
  return v === "item" || v === "board" ? v : null;
}
