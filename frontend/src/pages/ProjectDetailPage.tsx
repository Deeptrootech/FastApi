import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { projectsApi } from "../api/projects";
import { authApi } from "../api/auth";
import { useAuth } from "../auth/AuthContext";
import { useLoad } from "../hooks/useLoad";
import { ErrorMessage, Loading } from "../components/Feedback";
import IssueBrowser from "../components/IssueBrowser";
import MemberPanel from "../components/MemberPanel";
import CreateIssueForm from "../components/CreateIssueForm";

export default function ProjectDetailPage() {
  const projectId = Number(useParams().projectId);
  const { user } = useAuth();
  const result = useLoad(useCallback(async () => {
    const [project, members, users] = await Promise.all([projectsApi.get(projectId), projectsApi.members(projectId), authApi.users()]);
    return { project, members, users };
  }, [projectId]));
  if (result.loading) return <Loading />;
  if (result.error || !result.data) return <ErrorMessage message={result.error} />;
  const { project, members, users } = result.data;
  const canManage = user?.user_role === "admin" || members.some(m => m.user_id === user?.id && m.role === "owner");
  return <>
    <Link to="/projects">← Projects</Link>
    <header className="page-heading"><h1>{project.name}</h1><p>{project.description}</p></header>
    <div className="detail-grid"><div><IssueBrowser key={projectId} projectId={projectId} />
      <CreateIssueForm projectId={projectId} members={members} users={users} /></div>
      <MemberPanel projectId={projectId} members={members} users={users} canManage={canManage} onChange={result.reload} />
    </div>
  </>;
}
