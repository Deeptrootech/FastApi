import { useState, type FormEvent } from "react";
import { projectsApi } from "../api/projects";
import type { Member, User } from "../types";
import { ErrorMessage } from "./Feedback";

export default function MemberPanel({ projectId, members, users, canManage, onChange }: {
  projectId: number; members: Member[]; users: User[]; canManage: boolean; onChange: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const available = users.filter(user => !members.some(member => member.user_id === user.id));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try { await projectsApi.addMember(projectId, Number(data.get("user_id")), String(data.get("role"))); onChange(); }
    catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  return <section className="panel"><div className="panel-heading"><h2>Team members</h2></div>
    {members.map(member => <div className="list-item" key={member.id}>
      <strong>{users.find(u => u.id === member.user_id)?.name ?? `User #${member.user_id}`}</strong>
      <span className="badge">{member.role}</span>
    </div>)}
    {canManage && <form className="inline-form" onSubmit={submit}>
      <h3>Add a member</h3>
      <label>User<select name="user_id" required defaultValue=""><option value="" disabled>Select a user</option>
        {available.map(user => <option key={user.id} value={user.id}>{user.name} ({user.email})</option>)}
      </select></label>
      <label>Project role<select name="role"><option value="developer">Developer</option><option value="tester">Tester</option><option value="owner">Owner</option></select></label>
      <ErrorMessage message={error} /><button disabled={busy || !available.length}>{busy ? "Adding…" : "Add member"}</button>
    </form>}
  </section>;
}
