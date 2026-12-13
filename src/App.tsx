import { useCallback, useEffect, useState } from "react";
import { buildUpdateHtml, checkBugReport, gradeText, type CheckResult } from "./checker";
import { toBugReportInput, type MondayItem } from "./collect";
import { BOARD_ITEM_LIMIT, fetchBoardItems, fetchItem, getContext, monday, postUpdate, type AppContext } from "./mondayApi";

function ScoreBadge({ result }: { result: CheckResult }) {
  return (
    <span className={`badge badge-${result.grade}`} title={gradeText(result.grade)}>
      {result.score}
    </span>
  );
}

function ItemView({ itemId }: { itemId: string | number }) {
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

  if (error) return <p className="error">Could not read this item: {error}</p>;
  if (!item) return <p className="muted">Checking this report…</p>;

  const result = checkBugReport(toBugReportInput(item));

  const onPost = async () => {
    setPosting(true);
    try {
      await postUpdate(itemId, buildUpdateHtml(result));
      setPosted(true);
      monday.execute("notice", { message: "Checklist posted as an update", type: "success", timeout: 4000 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="panel">
      <header className="row">
        <ScoreBadge result={result} />
        <div>
          <h1>{gradeText(result.grade)}</h1>
          <p className="muted">Report quality score out of 100</p>
        </div>
        <button className="link" onClick={() => void load()}>Re-check</button>
      </header>

      <ul className="rules">
        {result.results.map((r) => (
          <li key={r.id} className={r.passed ? "pass" : "fail"}>
            <span className="mark" aria-hidden>{r.passed ? "✓" : "✗"}</span>
            <div>
              <strong>{r.label}</strong> <span className="muted">({r.weight})</span>
              {!r.passed && <p className="fix">{r.fix}</p>}
            </div>
          </li>
        ))}
      </ul>

      {result.missing.length > 0 && (
        <button className="primary" disabled={posting || posted} onClick={() => void onPost()}>
          {posted ? "Posted" : posting ? "Posting…" : "Ask reporter for missing details"}
        </button>
      )}
    </div>
  );
}

function BoardView({ boardId }: { boardId: string | number }) {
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

  if (error) return <p className="error">Could not read this board: {error}</p>;
  if (!items) return <p className="muted">Checking reports on this board…</p>;

  const rows = items
    .map((item) => ({ item, result: checkBugReport(toBugReportInput(item)) }))
    .sort((a, b) => a.result.score - b.result.score);
  const shown = onlyGaps ? rows.filter((r) => r.result.grade !== "ready") : rows;
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.result.score, 0) / rows.length) : 0;

  return (
    <div className="panel">
      <header className="row">
        <div>
          <h1>Bug report quality</h1>
          <p className="muted">
            {rows.length} items, average score {avg}. {rows.filter((r) => r.result.grade === "ready").length} ready for triage.
          </p>
          {truncated && <p className="muted">Showing the first {BOARD_ITEM_LIMIT} items on this board.</p>}
        </div>
        <label className="toggle">
          <input type="checkbox" checked={onlyGaps} onChange={(e) => setOnlyGaps(e.target.checked)} /> Only reports with gaps
        </label>
      </header>
      <table>
        <thead>
          <tr><th>Score</th><th>Item</th><th>Missing</th></tr>
        </thead>
        <tbody>
          {shown.map(({ item, result }) => (
            <tr key={item.id}>
              <td><ScoreBadge result={result} /></td>
              <td>
                <button className="link" onClick={() => monday.execute("openItemCard", { itemId: Number(item.id) })}>
                  {item.name}
                </button>
              </td>
              <td className="muted">{result.missing.map((m) => m.label).join(", ") || "Nothing"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {shown.length === 0 && <p className="muted">Every report on this board is ready for triage.</p>}
    </div>
  );
}

export default function App() {
  const [ctx, setCtx] = useState<AppContext | null>(null);

  useEffect(() => {
    getContext().then(setCtx, () => setCtx({}));
    const off = monday.listen("context", (res: { data: AppContext }) => setCtx(res.data));
    return () => {
      if (typeof off === "function") off();
    };
  }, []);

  useEffect(() => {
    document.body.dataset.theme = ctx?.theme ?? "light";
  }, [ctx?.theme]);

  if (!ctx) return <p className="muted">Loading…</p>;
  if (ctx.itemId) return <ItemView itemId={ctx.itemId} />;
  const boardId = ctx.boardId ?? ctx.boardIds?.[0];
  if (boardId) return <BoardView boardId={boardId} />;
  return <p className="muted">Open this app from an item or a board in monday.com.</p>;
}
