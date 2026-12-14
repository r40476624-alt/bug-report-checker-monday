import { describe, expect, it } from "vitest";
import { buildUpdateHtml, checkBugReport, gradeFor } from "../src/checker";
import { toBugReportInput, type MondayItem } from "../src/collect";

const good = {
  title: "Checkout button stays disabled after applying coupon",
  body: [
    "Steps to reproduce:",
    "1. Log in as a test customer",
    "2. Add any item to the cart",
    "3. Apply coupon SAVE10",
    "Expected: Checkout button becomes enabled",
    "Actual: button stays grey, console error 'TypeError: total is undefined'",
    "Environment: Chrome 131 on Windows 11, staging build v2.4.1",
  ].join("\n"),
  severity: "High",
  attachmentCount: 1,
};

describe("checkBugReport", () => {
  it("gives a complete report 100 and 'ready'", () => {
    const r = checkBugReport(good);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("ready");
    expect(r.missing).toHaveLength(0);
  });

  it("flags a bare report as incomplete with every rule missing", () => {
    const r = checkBugReport({ title: "bug", body: "", severity: "", attachmentCount: 0 });
    expect(r.score).toBe(0);
    expect(r.grade).toBe("incomplete");
    expect(r.missing.map((m) => m.id)).toEqual([
      "title", "steps", "expected", "actual", "environment", "severity", "evidence",
    ]);
  });

  it("rejects generic titles even when long enough", () => {
    expect(checkBugReport({ ...good, title: "doesn't work" }).missing.map((m) => m.id)).toContain("title");
    expect(checkBugReport({ ...good, title: "It is broken" }).missing.map((m) => m.id)).not.toContain("title");
  });

  it("accepts numbered steps without a heading", () => {
    const r = checkBugReport({ ...good, body: "1. Open settings\n2. Click Save\nExpected: saved. Actual: 500 error on production" });
    expect(r.results.find((x) => x.id === "steps")?.passed).toBe(true);
  });

  it("counts links or logs as evidence when nothing is attached", () => {
    const r = checkBugReport({ ...good, attachmentCount: 0, body: "see https://example.com/log/123" });
    expect(r.results.find((x) => x.id === "evidence")?.passed).toBe(true);
  });

  it("grades by thresholds", () => {
    expect(gradeFor(80)).toBe("ready");
    expect(gradeFor(79)).toBe("needs-work");
    expect(gradeFor(50)).toBe("needs-work");
    expect(gradeFor(49)).toBe("incomplete");
  });

  it("weights add up to 100", () => {
    const r = checkBugReport(good);
    expect(r.results.reduce((s, x) => s + x.weight, 0)).toBe(100);
  });
});

describe("buildUpdateHtml", () => {
  it("lists missing items and escapes HTML", () => {
    const html = buildUpdateHtml(checkBugReport({ title: "<b>x</b>", body: "", severity: "", attachmentCount: 0 }));
    expect(html).toContain("0/100");
    expect(html).toContain("<li><strong>Steps to reproduce</strong>");
    expect(html).not.toContain("<b>x</b>");
  });

  it("says the report is complete when nothing is missing", () => {
    expect(buildUpdateHtml(checkBugReport(good))).toContain("everything needed");
  });
});

describe("toBugReportInput", () => {
  const item: MondayItem = {
    id: "1",
    name: "Export to CSV drops the last row",
    column_values: [
      { id: "status", type: "status", text: "Working on it", column: { title: "Status" } },
      { id: "sev", type: "status", text: "Critical", column: { title: "Severity" } },
      { id: "exp", type: "long_text", text: "All 10 rows in the file", column: { title: "Expected result" } },
      { id: "files", type: "file", text: "a.png, b.png", value: '{"files":[{},{}]}', column: { title: "Files" } },
    ],
    updates: [{ id: "u1", text_body: "Seen on Firefox 133", assets: [{ id: "x" }] }],
  };

  it("collects severity, text columns with titles, updates and files", () => {
    const input = toBugReportInput(item);
    expect(input.severity).toBe("Critical");
    expect(input.body).toContain("Expected result:\nAll 10 rows");
    expect(input.body).toContain("Firefox 133");
    expect(input.attachmentCount).toBe(3); // 2 in file column + 1 on update
  });

  it("uses item-level assets when present instead of double counting", () => {
    const input = toBugReportInput({ ...item, assets: [{ id: "a" }, { id: "b" }] });
    expect(input.attachmentCount).toBe(2);
  });

  it("ignores the app's own checklist updates", () => {
    const own = { id: "u2", text_body: "Bug Report Checker: 65/100 (Needs more detail) Please add: Actual result, Environment (Chrome), Evidence https://x" };
    const input = toBugReportInput({ ...item, updates: [own] });
    expect(input.body).not.toContain("Bug Report Checker:");
    expect(checkBugReport(input).results.find((r) => r.id === "actual")?.passed).toBe(false);
  });

  it("ignores the workflow Status column for severity", () => {
    const input = toBugReportInput({ ...item, column_values: item.column_values.filter((c) => c.id !== "sev") });
    expect(input.severity).toBe("");
  });
});
