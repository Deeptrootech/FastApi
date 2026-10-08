import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { issuesApi } from "../api/issues";
import { useLoad } from "../hooks/useLoad";
import { ErrorMessage, Loading } from "./Feedback";
import IssueList from "./IssueList";
import Pagination from "./Pagination";

export default function IssueBrowser({ projectId }: { projectId?: number }) {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const priority = params.get("priority") ?? "";
  const rawOffset = Number(params.get("offset") ?? 0);
  const offset = Number.isSafeInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  function filter(key: string, value: string) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== "offset") next.delete("offset");
      return next;
    });
  }
  const load = useCallback(() => {
    const params = new URLSearchParams({ offset: String(offset), limit: "10" });
    if (projectId) params.set("project_id", String(projectId));
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    return issuesApi.list(params);
  }, [projectId, status, priority, offset]);
  const result = useLoad(load);
  return <section className="panel">
    <div className="panel-heading"><h2>Issues</h2></div>
    <div className="filters">
      <label>Status<select value={status} onChange={e => { filter("status", e.target.value); }}>
        <option value="">All statuses</option>
        {["open", "in_progress", "blocked", "resolved", "closed"].map(s => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
      </select></label>
      <label>Priority<select value={priority} onChange={e => { filter("priority", e.target.value); }}>
        <option value="">All priorities</option>
        {["low", "medium", "high"].map(p => <option key={p}>{p}</option>)}
      </select></label>
    </div>
    <ErrorMessage message={result.error} />
    {result.error && <button onClick={result.reload}>Try again</button>}
    {result.loading ? <Loading /> : !result.error && result.data && <>
      <IssueList issues={result.data.data} />
      <Pagination offset={offset} total={result.data.total} onChange={value => filter("offset", String(value))} />
    </>}
  </section>;
}
