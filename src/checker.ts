import { CHECKLIST_PREFIX } from "./collect";
// Core rules for scoring a bug report. Pure functions, no monday.com calls,
// so the same logic can be shared with the Jira (Forge) app later.

export interface BugReportInput {
  title: string;
  /** All free text: long-text/text columns plus recent update bodies. */
  body: string;
  /** Label of a severity/priority status column, empty if unset. */
  severity: string;
  /** Number of files attached to the item or its updates. */
  attachmentCount: number;
}

export type RuleId =
  | "title"
  | "steps"
  | "expected"
  | "actual"
  | "environment"
  | "severity"
  | "evidence";

export interface RuleResult {
  id: RuleId;
  label: string;
  weight: number;
  passed: boolean;
  /** Shown when the rule fails: what the reporter should add. */
  fix: string;
}

export type Grade = "ready" | "needs-work" | "incomplete";

export interface CheckResult {
  score: number; // 0..100
  grade: Grade;
  results: RuleResult[];
  missing: RuleResult[];
}

const GENERIC_TITLES = [
  /^bug$/i,
  /^error$/i,
  /^issue$/i,
  /^problem$/i,
  /^broken$/i,
  /^(it )?(does ?n[o']?t|not) work(ing)?$/i,
  /^fix( this| it)?$/i,
  /^help$/i,
  /^new item$/i,
  /^task \d*$/i,
];

const has = (re: RegExp, text: string) => re.test(text);

function titleOk(title: string): boolean {
  const t = title.trim();
  if (t.length < 10) return false;
  if (GENERIC_TITLES.some((re) => re.test(t))) return false;
  return t.split(/\s+/).length >= 3;
}

function stepsOk(body: string): boolean {
  if (has(/steps?\s*(to\s*)?(reproduce|repro)|repro(duction)?\s*steps|\bSTR\s*:/i, body)) return true;
  // Two or more numbered or bulleted lines count as steps.
  const listLines = body.split(/\r?\n/).filter((l) => /^\s*(\d+[.)]|[-*•])\s+\S/.test(l));
  return listLines.length >= 2;
}

function expectedOk(body: string): boolean {
  return has(/\bexpected\b|\bshould (be|show|display|return|open|work)\b/i, body);
}

function actualOk(body: string): boolean {
  return has(/\bactual(ly)?\b|\binstead\b|\bbut (it )?(got|gets|shows|returns|displays)\b|\bobserved\b|\bcurrent(ly)? behaviou?r\b/i, body);
}

function environmentOk(body: string): boolean {
  return has(
    /\b(chrome|firefox|safari|edge|browser|windows|macos|mac os|linux|ubuntu|ios|android|iphone|pixel|samsung|staging|production|prod|dev(elopment)? env|environment|version|build|release)\b|\bv\d+(\.\d+)+\b/i,
    body
  );
}

function evidenceOk(body: string, attachmentCount: number): boolean {
  if (attachmentCount > 0) return true;
  return has(/https?:\/\/\S+|```|\bstack ?trace\b|\btraceback\b|\bexception\b|\bscreenshot\b|\bconsole (log|error)\b|\berror code\b/i, body);
}

export const RULES: Array<{
  id: RuleId;
  label: string;
  weight: number;
  fix: string;
  test: (i: BugReportInput) => boolean;
}> = [
  {
    id: "title",
    label: "Specific title",
    weight: 15,
    fix: "Use a title of 3+ words that names the feature and the failure, e.g. \"Checkout button stays disabled after adding a coupon\".",
    test: (i) => titleOk(i.title),
  },
  {
    id: "steps",
    label: "Steps to reproduce",
    weight: 25,
    fix: "Add numbered steps to reproduce, starting from a known state (1. Log in as… 2. Open… 3. Click…).",
    test: (i) => stepsOk(i.body),
  },
  {
    id: "expected",
    label: "Expected result",
    weight: 15,
    fix: "Say what should have happened (\"Expected: …\").",
    test: (i) => expectedOk(i.body),
  },
  {
    id: "actual",
    label: "Actual result",
    weight: 15,
    fix: "Say what actually happened instead (\"Actual: …\"), including any error message.",
    test: (i) => actualOk(i.body),
  },
  {
    id: "environment",
    label: "Environment",
    weight: 10,
    fix: "Add where it happens: app version or build, browser/OS or device, and environment (staging/production).",
    test: (i) => environmentOk(i.body),
  },
  {
    id: "severity",
    label: "Severity / priority set",
    weight: 10,
    fix: "Set the Severity or Priority column so the team can triage it.",
    test: (i) => i.severity.trim().length > 0,
  },
  {
    id: "evidence",
    label: "Evidence",
    weight: 10,
    fix: "Attach a screenshot or recording, or paste a log, stack trace or link.",
    test: (i) => evidenceOk(i.body, i.attachmentCount),
  },
];

export function gradeFor(score: number): Grade {
  if (score >= 80) return "ready";
  if (score >= 50) return "needs-work";
  return "incomplete";
}

export function checkBugReport(input: BugReportInput): CheckResult {
  const results: RuleResult[] = RULES.map((r) => ({
    id: r.id,
    label: r.label,
    weight: r.weight,
    passed: r.test(input),
    fix: r.fix,
  }));
  const score = results.reduce((s, r) => s + (r.passed ? r.weight : 0), 0);
  return {
    score,
    grade: gradeFor(score),
    results,
    missing: results.filter((r) => !r.passed),
  };
}

const GRADE_TEXT: Record<Grade, string> = {
  ready: "Ready for triage",
  "needs-work": "Needs more detail",
  incomplete: "Incomplete",
};

export function gradeText(grade: Grade): string {
  return GRADE_TEXT[grade];
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** HTML body for a monday.com update asking the reporter for missing info. */
export function buildUpdateHtml(result: CheckResult): string {
  const head = `<p><strong>${CHECKLIST_PREFIX} ${result.score}/100 (${gradeText(result.grade)})</strong></p>`;
  if (result.missing.length === 0) {
    return `${head}<p>This report has everything needed to start work.</p>`;
  }
  const items = result.missing
    .map((m) => `<li><strong>${escapeHtml(m.label)}</strong>: ${escapeHtml(m.fix)}</li>`)
    .join("");
  return `${head}<p>Please add the following so the team can reproduce this:</p><ul>${items}</ul>`;
}
