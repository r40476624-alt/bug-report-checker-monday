// Turns a monday.com GraphQL item into the checker's input.
import type { BugReportInput } from "./checker";

export interface MondayColumnValue {
  id: string;
  type: string;
  text: string | null;
  value?: string | null;
  column?: { title: string } | null;
}

export interface MondayItem {
  id: string;
  name: string;
  column_values: MondayColumnValue[];
  updates?: Array<{ id: string; text_body?: string | null; assets?: Array<{ id: string }> | null }> | null;
  assets?: Array<{ id: string }> | null;
}

const TEXT_TYPES = new Set(["long_text", "text", "link", "doc"]);
const SEVERITY_TITLE = /severity|priority|impact|urgency/i;

function fileCount(col: MondayColumnValue): number {
  if (col.type !== "file" || !col.value) return 0;
  try {
    const parsed = JSON.parse(col.value) as { files?: unknown[] };
    return Array.isArray(parsed.files) ? parsed.files.length : 0;
  } catch {
    return col.text ? col.text.split(",").filter((s) => s.trim()).length : 0;
  }
}

/** Updates posted by "Ask reporter for missing details" start with this. */
export const CHECKLIST_PREFIX = "Bug Report Checker:";

export function isOwnChecklist(text: string): boolean {
  return text.trimStart().startsWith(CHECKLIST_PREFIX);
}

export function toBugReportInput(item: MondayItem): BugReportInput {
  const parts: string[] = [];
  let severity = "";
  let attachments = item.assets?.length ?? 0;

  for (const col of item.column_values ?? []) {
    const title = col.column?.title ?? "";
    const text = (col.text ?? "").trim();
    if (TEXT_TYPES.has(col.type) && text) {
      // Keep the column title so "Expected result: ..." style columns count.
      parts.push(`${title}:\n${text}`);
    }
    if (!severity && col.type === "status" && SEVERITY_TITLE.test(title) && text) {
      severity = text;
    }
    if (!severity && col.type === "dropdown" && SEVERITY_TITLE.test(title) && text) {
      severity = text;
    }
    // When the item-level assets list is missing, count files from file columns.
    if (!item.assets) attachments += fileCount(col);
  }

  for (const u of item.updates ?? []) {
    // Skip the app's own checklist updates: they name every check, so
    // counting them would make any report look complete.
    if (u.text_body && !isOwnChecklist(u.text_body)) parts.push(u.text_body);
    if (!item.assets) attachments += u.assets?.length ?? 0;
  }

  return {
    title: item.name ?? "",
    body: parts.join("\n\n"),
    severity,
    attachmentCount: attachments,
  };
}
