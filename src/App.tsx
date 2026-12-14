import { useCallback, useEffect, useState } from "react";
import { AttentionBox, Button, Checkbox, Heading, Loader, Text, ThemeProvider } from "@vibe/core";
import { buildUpdateHtml, checkBugReport, gradeText, type CheckResult } from "./checker";
import { toBugReportInput, type MondayItem } from "./collect";
import {
  BOARD_ITEM_LIMIT,
  fetchBoardItems,
  fetchItem,
  getContext,
  monday,
  openHelp,
  postUpdate,
  reportValueCreated,
  type AppContext,
} from "./mondayApi";
import { applyViewOnly, subscriptionStatus, type SubscriptionStatus } from "./subscription";

type ViewKind = "item" | "board";

const ONBOARDING: Record<ViewKind, string[]> = {
  item: [
    "The score (out of 100) checks this report for 7 things a developer needs to reproduce a bug.",
    "Each red cross says exactly what to add, such as steps, expected and actual results, or environment.",
    "Click \u201cAsk reporter for missing details\u201d to post a checklist update the reporter can follow.",
  ],
  board: [
    "Every report on this board is scored out of 100, weakest first.",
    "The Missing column shows what each report needs before triage.",
    "Click a report to open it, then use the Bug Report Checker item view to ask the reporter for details.",
  ],
};

function storageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage can be unavailable inside iframes; onboarding just shows again */
  }
}

function Onboarding({ kind }: { kind: ViewKind }) {
  const key = `brc-onboarding-done-${kind}`;
  const [open, setOpen] = useState(() => storageGet(key) !== "1");
  if (!open) return null;
  return (
    <div className="notice">
      <AttentionBox
        type="primary"
        title="How Bug Report Checker works"
        onClose={() => {
          storageSet(key, "1");
          setOpen(false);
        }}
      >
        <ol className="steps">
          {ONBOARDING[kind].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      </AttentionBox>
    </div>
  );
}

function HelpButton() {
  return (
    <Button kind="tertiary" size="small" onClick={openHelp}>
      How to use
    </Button>
  );
}

function ScoreBadge({ result }: { result: CheckResult }) {
  return (
    <span className={`badge badge-${result.grade}`} title={gradeText(result.grade)} aria-label={`Score ${result.score} of 100`}>
      {result.score}
    </span>
  );
}

function Loading({ text }: { text: string }) {
  return (
    <div className="row panel">
      <Loader size={24} />
      <Text type="text2" color="secondary">{text}</Text>
    </div>
  );
}

function ErrorBox({ text }: { text: string }) {
  return (
    <div className="panel">
      <AttentionBox type="negative" title="Something went wrong" text={text} />
    </div>
  );
}

function SubscriptionNotice({ status }: { status: SubscriptionStatus }) {
  if (!status.notice) return null;
  return (
    <div className="notice">
      <AttentionBox compact type={status.state === "expired" ? "warning" : "primary"} text={status.notice} />
    </div>
  );
}

function ItemView({ itemId, sub }: { itemId: string | number; sub: SubscriptionStatus }) {
  const [item, setItem] = useState<MondayItem | null>(null);
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      setItem(await fetchItem(itemId));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [itemId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <ErrorBox text={`Could not read this item: ${error}`} />;
  if (!item) return <Loading text="Checking this report…" />;

  const result = checkBugReport(toBugReportInput(item));

  const onPost = async () => {
    setPosting(true);
    try {
      await postUpdate(itemId, buildUpdateHtml(result));
      setPosted(true);
      reportValueCreated();
      monday.execute("notice", { message: "Checklist posted as an update", type: "success", timeout: 4000 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="panel">
      <SubscriptionNotice status={sub} />
      <Onboarding kind="item" />
      <header className="row">
        <ScoreBadge result={result} />
        <div>
          <Heading type="h3">{gradeText(result.grade)}</Heading>
          <Text type="text2" color="secondary">Report quality score out of 100</Text>
        </div>
        <div className="actions">
          <HelpButton />
          <Button kind="tertiary" size="small" onClick={() => void load()}>
            Re-check
          </Button>
        </div>
      </header>

      <ul className="rules">
        {result.results.map((r) => (
          <li key={r.id} className={r.passed ? "pass" : "fail"}>
            <span className="mark" aria-hidden>{r.passed ? "✓" : "✗"}</span>
            <div>
              <Text type="text1" element="span"><strong>{r.label}</strong></Text>{" "}
              <Text type="text2" color="secondary" element="span">({r.weight})</Text>
              {!r.passed && <Text type="text2" color="secondary" ellipsis={false}>{r.fix}</Text>}
            </div>
          </li>
        ))}
      </ul>

      {result.missing.length > 0 && (
        <Button
          kind="primary"
          onClick={() => void onPost()}
          loading={posting}
          disabled={!sub.canWrite || posted}
          success={posted}
          successText="Posted"
        >
          Ask reporter for missing details
        </Button>
      )}
    </div>
  );
}

function BoardView({ boardId, sub }: { boardId: string | number; sub: SubscriptionStatus }) {
  const [items, setItems] = useState<MondayItem[] | null>(null);
  const [error, setError] = useState("");
  const [onlyGaps, setOnlyGaps] = useState(true);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    fetchBoardItems(boardId).then(
      (res) => {
        setItems(res.items);
        setTruncated(res.truncated);
      },
      (e: Error) => setError(e.message)
    );
  }, [boardId]);

  if (error) return <ErrorBox text={`Could not read this board: ${error}`} />;
  if (!items) return <Loading text="Checking reports on this board…" />;

  const rows = items
    .map((item) => ({ item, result: checkBugReport(toBugReportInput(item)) }))
    .sort((a, b) => a.result.score - b.result.score);
  const shown = onlyGaps ? rows.filter((r) => r.result.grade !== "ready") : rows;
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.result.score, 0) / rows.length) : 0;
  const ready = rows.filter((r) => r.result.grade === "ready").length;

  return (
    <div className="panel">
      <SubscriptionNotice status={sub} />
      <Onboarding kind="board" />
      <header className="row">
        <div>
          <Heading type="h3">Bug report quality</Heading>
          <Text type="text2" color="secondary">
            {rows.length} items, average score {avg}. {ready} ready for triage.
          </Text>
          {truncated && (
            <Text type="text2" color="secondary">Showing the first {BOARD_ITEM_LIMIT} items on this board.</Text>
          )}
        </div>
        <div className="actions">
          <HelpButton />
          <Checkbox label="Only reports with gaps" checked={onlyGaps} onChange={(e) => setOnlyGaps(e.target.checked)} />
        </div>
      </header>
      <table>
        <thead>
          <tr>
            <th><Text type="text2" color="secondary">Score</Text></th>
            <th><Text type="text2" color="secondary">Item</Text></th>
            <th><Text type="text2" color="secondary">Missing</Text></th>
          </tr>
        </thead>
        <tbody>
          {shown.map(({ item, result }) => (
            <tr key={item.id}>
              <td><ScoreBadge result={result} /></td>
              <td>
                <button className="item-link" onClick={() => monday.execute("openItemCard", { itemId: Number(item.id) })}>
                  {item.name}
                </button>
              </td>
              <td><Text type="text2" color="secondary" ellipsis={false}>{result.missing.map((m) => m.label).join(", ") || "Nothing"}</Text></td>
            </tr>
          ))}
        </tbody>
      </table>
      {shown.length === 0 && (
        <Text type="text2" color="secondary">Every report on this board is ready for triage.</Text>
      )}
    </div>
  );
}

type Theme = "light" | "dark" | "black";
const toTheme = (t?: string): Theme => (t === "dark" || t === "black" ? t : "light");

export default function App() {
  const [ctx, setCtx] = useState<AppContext | null>(null);

  useEffect(() => {
    getContext().then(setCtx, () => setCtx({}));
    const off = monday.listen("context", (res: { data: AppContext }) => setCtx(res.data));
    return () => {
      if (typeof off === "function") off();
    };
  }, []);

  const theme = toTheme(ctx?.theme);
  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  const sub = applyViewOnly(subscriptionStatus(ctx?.subscription), ctx?.user?.isViewOnly);
  let content: JSX.Element;
  if (!ctx) content = <Loading text="Loading…" />;
  else if (ctx.itemId) content = <ItemView itemId={ctx.itemId} sub={sub} />;
  else if (ctx.boardId ?? ctx.boardIds?.[0]) content = <BoardView boardId={(ctx.boardId ?? ctx.boardIds?.[0])!} sub={sub} />;
  else content = (
    <div className="panel">
      <Text type="text1" color="secondary">Open this app from an item or a board in monday.com.</Text>
    </div>
  );

  return (
    <ThemeProvider systemTheme={theme}>
      <div className="app">{content}</div>
    </ThemeProvider>
  );
}
