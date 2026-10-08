import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { issuesApi } from "../api/issues";
import type { Member, User } from "../types";
import { ErrorMessage } from "./Feedback";

export default function CreateIssueForm({ projectId, members, users }: { projectId: number; members: Member[]; users: User[] }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try {
      const issue = await issuesApi.create(projectId, {
        title: String(data.get("title")), description: String(data.get("description")),
        priority: String(data.get("priority")), assigned_to: Number(data.get("assigned_to")),
      });
      navigate(`/issues/${issue.id}`);
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  return <section className="panel"><div className="panel-heading"><h2>Create an issue</h2></div>
    <form className="inline-form" onSubmit={submit}>
      <label>Title<input name="title" maxLength={100} required /></label>
      <label>Description<textarea name="description" maxLength={100} required /></label>
      <label>Priority<select name="priority" defaultValue="medium"><option>low</option><option>medium</option><option>high</option></select></label>
      <label>Assignee<select name="assigned_to" required defaultValue=""><option value="" disabled>Select a member</option>
        {members.map(member => <option value={member.user_id} key={member.id}>{users.find(u => u.id === member.user_id)?.name ?? `User #${member.user_id}`}</option>)}
      </select></label>
      <ErrorMessage message={error} /><button className="primary" disabled={busy || !members.length}>{busy ? "Creating…" : "Create issue"}</button>
    </form>
  </section>;
}
