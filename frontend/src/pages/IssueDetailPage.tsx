import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { issuesApi } from "../api/issues";
import { projectsApi } from "../api/projects";
import { authApi } from "../api/auth";
import { useAuth } from "../auth/AuthContext";
import { useLoad } from "../hooks/useLoad";
import { ErrorMessage, Loading } from "../components/Feedback";
import CommentsPanel from "../components/CommentsPanel";
import type { Status } from "../types";

// These buttons mirror the workflow; FastAPI enforces the rules.
const transitions: Record<Status, Status[]> = {
  open: ["in_progress"], in_progress: ["blocked", "resolved"],
  blocked: ["in_progress"], resolved: ["closed"], closed: [],
};

export default function IssueDetailPage() {
  const issueId = Number(useParams().issueId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const result = useLoad(useCallback(async () => {
    const issue = await issuesApi.get(issueId);
    const [comments, activity, users, members] = await Promise.all([
      issuesApi.comments(issueId), issuesApi.activity(issueId), authApi.users(), projectsApi.members(issue.project_id),
    ]);
    return { issue, comments, activity, users, members };
  }, [issueId]));
  async function changeStatus(status: Status) {
    setBusy(true); setError("");
    try { await issuesApi.changeStatus(issueId, status); result.reload(); }
    catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm("Delete this issue? It will be hidden from the issue list.")) return;
    setBusy(true); setError("");
    try { await issuesApi.remove(issueId); navigate(`/projects/${result.data?.issue.project_id}`); }
    catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  if (result.loading) return <Loading />;
  if (result.error || !result.data) return <ErrorMessage message={result.error} />;
  const { issue, comments, activity, users, members } = result.data;
  const canDelete = user?.user_role === "admin" || members.some(m => m.user_id === user?.id && m.role === "owner");
  return <>
    <Link to={`/projects/${issue.project_id}`}>← Back to project</Link>
    <header className="page-heading"><small>Issue #{issue.id}</small><h1>{issue.title}</h1><p>{issue.description}</p></header>
    <section className="panel padded">
      <div className="badges"><span className={`badge ${issue.priority}`}>{issue.priority}</span><span className="badge">{issue.status.replaceAll("_", " ")}</span></div>
      <p>Assigned to <strong>{users.find(u => u.id === issue.assigned_to_id)?.name ?? issue.assigned_to_id}</strong></p>
      <div className="actions">{transitions[issue.status].map(status => <button disabled={busy} onClick={() => changeStatus(status)} key={status}>Move to {status.replaceAll("_", " ")}</button>)}
        {canDelete && <button className="danger" disabled={busy} onClick={remove}>Delete issue</button>}</div>
      <ErrorMessage message={error} />
    </section>
    <div className="detail-grid">
      <CommentsPanel issueId={issueId} comments={comments} users={users} onChange={result.reload} />
      <section className="panel"><div className="panel-heading"><h2>Activity</h2></div>
        {activity.map(event => <article className="list-item" key={event.id}>
          <p>{event.metadata_}</p><small>{new Date(event.timestamp.endsWith("Z") ? event.timestamp : event.timestamp + "Z").toLocaleString()}</small>
        </article>)}
      </section>
    </div>
  </>;
}
