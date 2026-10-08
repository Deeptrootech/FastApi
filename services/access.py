"""Shared project access checks used by the HTTP routes."""
from fastapi import HTTPException

from models.issues import Issue
from models.projects import Project, ProjectMember


def require_project(db, project_id, user, owner_only=False):
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(404, "Project not found")
    member = db.query(ProjectMember).filter_by(project_id=project_id, user_id=user.id).first()
    if user.user_role != "admin":
        if member is None or (owner_only and member.role != "owner"):
            raise HTTPException(403, "You do not have permission for this project")
    return project


def require_issue(db, issue_id, user):
    issue = Issue.get_active_issues_query(db).filter_by(id=issue_id).first()
    if issue is None:
        raise HTTPException(404, "Issue not found")
    if issue.project_id is None:
        raise HTTPException(409, "This legacy issue needs a project assigned by an administrator")
    require_project(db, issue.project_id, user)
    return issue

