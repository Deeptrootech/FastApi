import { useCallback, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { projectsApi } from "../api/projects";
import { useAuth } from "../auth/AuthContext";
import { useLoad } from "../hooks/useLoad";
import { ErrorMessage, Loading } from "../components/Feedback";
import Pagination from "../components/Pagination";
import Dialog from "../components/Dialog";
import Icon from "../components/Icon";

export default function ProjectsPage() {
  const { user } = useAuth();
  const [offset, setOffset] = useState(0);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const result = useLoad(useCallback(() => projectsApi.list(offset), [offset]));
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try {
      await projectsApi.create(String(data.get("name")).trim(), String(data.get("description")).trim());
      setCreating(false); setOffset(0); result.reload();
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  return <>
    <header className="page-heading heading-row"><div><span className="eyebrow">Your workspace, organized</span><h1>Projects</h1><p>A home for every idea. A clear path for every team.</p></div>{user?.user_role !== "guest" && <button className="primary" onClick={() => { setError(""); setCreating(true); }}><Icon name="plus" />New project</button>}</header>
    <div className="workspace-banner"><div><span className="eyebrow">From open to done</span><h2>Move good work forward.</h2><p>Choose a project to organize issues and collaborate with your team.</p></div><div className="banner-art" aria-hidden="true"><span /><span /><span /><Icon name="check" /></div></div>
    <div className="section-heading"><h2>All projects <span className="count">{result.data?.total ?? "…"}</span></h2><span className="muted">Shared with you</span></div>
    <ErrorMessage message={result.error} />
    {result.error && <button onClick={result.reload}>Try again</button>}
    {result.loading ? <Loading /> : !result.error && result.data && <>
      {!result.data.total && <section className="panel empty"><Icon name="projects" /><h2>Your next project starts here</h2><p>Create a project or ask a project owner to add you to their team.</p></section>}
      <div className="project-grid">{result.data.data.map((project, index) => <Link className="project-card" key={project.id} to={`/projects/${project.id}`}>
        <div className="project-card-top"><span className={`project-icon tone-${index % 4}`}><Icon name="projects" /></span><span className="project-id">PRJ-{project.id}</span></div>
        <h3>{project.name}</h3><p>{project.description}</p><div className="project-card-footer"><span>Open project</span><Icon name="arrow" /></div>
      </Link>)}</div>
      <Pagination offset={offset} total={result.data.total} onChange={setOffset} />
    </>}
    {creating && <Dialog title="Create a project" onClose={() => { if (!busy) setCreating(false); }}><form className="dialog-form" onSubmit={create}><p className="muted">Give your team a shared space to plan and track work.</p>
      <label>Project name<input name="name" placeholder="e.g. Customer portal" maxLength={100} pattern=".*\S.*" autoFocus required /></label>
      <label>Description<textarea name="description" placeholder="What are you working towards?" maxLength={100} required /></label>
      <ErrorMessage message={error} /><div className="dialog-actions"><button type="button" disabled={busy} onClick={() => setCreating(false)}>Cancel</button><button className="primary" disabled={busy}>{busy ? "Creating…" : "Create project"}</button></div>
    </form></Dialog>}
  </>;
}
