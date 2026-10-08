from fastapi import APIRouter, Depends, HTTPException, Query
from database.database import get_db
from dependency import is_authenticated
from models.activity_logs import ActivityLog
from models.issues import Issue, PriorityEnum, StatusEnum
from models.projects import ProjectMember
from schema.activity import ResponseActivity
from schema.issue import CreateIssue, ResponseIssue, ChangeIssueStatus, ResponseIssueList
from services.access import require_project, require_issue
from utils.activity_log import create_activity_log
from utils.pagination import paginate

router = APIRouter()

ALLOWED_TRANSITIONS = {
    StatusEnum.OPEN: [StatusEnum.IN_PROGRESS],
    StatusEnum.IN_PROGRESS: [StatusEnum.BLOCKED, StatusEnum.RESOLVED],
    StatusEnum.BLOCKED: [StatusEnum.IN_PROGRESS],
    StatusEnum.RESOLVED: [StatusEnum.CLOSED],
}


@router.get("/issues", response_model=ResponseIssueList)
def list_issues(project_id: int | None = None, status: StatusEnum | None = None,
                priority: PriorityEnum | None = None, assigned_to: int | None = None,
                limit: int = Query(10, ge=1, le=100), offset: int = Query(0, ge=0),
                db=Depends(get_db), user=Depends(is_authenticated)):
    query = Issue.get_active_issues_query(db)
    if user.user_role != "admin":
        query = query.join(ProjectMember, ProjectMember.project_id == Issue.project_id).filter(
            ProjectMember.user_id == user.id)
    if project_id is not None:
        require_project(db, project_id, user)
        query = query.filter(Issue.project_id == project_id)
    if status:
        query = query.filter(Issue.status == status)
    if priority:
        query = query.filter(Issue.priority == priority)
    if assigned_to is not None:
        query = query.filter(Issue.assigned_to_id == assigned_to)
    total, data = paginate(query.order_by(Issue.id.desc()), offset, limit)
    return {"total": total, "data": data}


@router.get("/issues/{issue_id}", response_model=ResponseIssue)
def get_issue(issue_id: int, db=Depends(get_db), user=Depends(is_authenticated)):
    return require_issue(db, issue_id, user)


@router.post("/projects/{project_id}/issues/", response_model=ResponseIssue)
def create_issue(project_id: int, payload: CreateIssue, db=Depends(get_db), user=Depends(is_authenticated)):
    require_project(db, project_id, user)
    member = db.query(ProjectMember).filter_by(project_id=project_id, user_id=payload.assigned_to).first()
    if member is None:
        raise HTTPException(403, "Assigned user must be a project member")
    if payload.status != StatusEnum.OPEN:
        raise HTTPException(400, "New issues must start as open")
    issue = Issue(project_id=project_id, title=payload.title, description=payload.description,
                  priority=payload.priority, status=StatusEnum.OPEN, assigned_to_id=payload.assigned_to)
    db.add(issue)
    db.flush()
    create_activity_log(issue.id, "issue_created", user.id, f"Issue created by {user.name}", db)
    db.commit()
    db.refresh(issue)
    return issue


@router.patch("/issues/{issue_id}/status", response_model=ResponseIssue)
def change_status(issue_id: int, payload: ChangeIssueStatus, db=Depends(get_db), user=Depends(is_authenticated)):
    issue = require_issue(db, issue_id, user)
    previous = issue.status
    if payload.status not in ALLOWED_TRANSITIONS.get(previous, []):
        raise HTTPException(400, "Invalid status transition")
    issue.status = payload.status
    create_activity_log(issue.id, "status_changed", user.id, f"{previous.value} → {payload.status.value}", db)
    db.commit()
    db.refresh(issue)
    return issue


@router.get("/issues/{issue_id}/activity/", response_model=list[ResponseActivity])
def list_activity(issue_id: int, db=Depends(get_db), user=Depends(is_authenticated)):
    require_issue(db, issue_id, user)
    return db.query(ActivityLog).filter_by(issue_id=issue_id).order_by(ActivityLog.id.desc()).all()


@router.delete("/issues/{issue_id}")
@router.delete("/issue/{issue_id}/delete", include_in_schema=False)
def delete_issue(issue_id: int, db=Depends(get_db), user=Depends(is_authenticated)):
    issue = require_issue(db, issue_id, user)
    require_project(db, issue.project_id, user, owner_only=True)
    issue.is_deleted = True
    create_activity_log(issue.id, "issue_deleted", user.id, f"Issue deleted by {user.name}", db)
    db.commit()
    return {"message": "Issue deleted"}
