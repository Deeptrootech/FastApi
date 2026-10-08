import { Link } from "react-router-dom";
import type { Issue } from "../types";

export default function IssueList({ issues }: { issues: Issue[] }) {
  if (!issues.length) return <p className="empty">No issues match these filters.</p>;
  return <div className="list">{issues.map(issue =>
    <Link className="list-item issue issue-link" key={issue.id} to={`/issues/${issue.id}`}>
      <div><small className="issue-id"><span className={`status-dot ${issue.status}`} />ISS-{issue.id}</small><h3>{issue.title}</h3><p>{issue.description}</p></div>
      <div className="badges"><span className={`badge ${issue.priority}`}>{issue.priority}</span>
        <span className={`badge ${issue.status}`}>{issue.status.replaceAll("_", " ")}</span></div>
    </Link>)}</div>;
}
