import { useState, type FormEvent } from "react";
import { issuesApi } from "../api/issues";
import type { Comment, User } from "../types";
import { ErrorMessage } from "./Feedback";

export default function CommentsPanel({ issueId, comments, users, onChange }: {
  issueId: number; comments: Comment[]; users: User[]; onChange: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true); setError("");
    try { await issuesApi.comment(issueId, String(new FormData(form).get("text"))); form.reset(); onChange(); }
    catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  return <section className="panel"><div className="panel-heading"><h2>Comments</h2></div>
    {!comments.length && <p className="empty">Start the discussion.</p>}
    {comments.map(comment => <article className="list-item" key={comment.id}>
      <strong>{users.find(u => u.id === comment.user_id)?.name ?? `User #${comment.user_id}`}</strong><p>{comment.text}</p>
    </article>)}
    <form className="inline-form" onSubmit={submit}>
      <label>Add a comment<textarea name="text" maxLength={100} required /></label>
      <ErrorMessage message={error} /><button className="primary" disabled={busy}>{busy ? "Posting…" : "Post comment"}</button>
    </form>
  </section>;
}
