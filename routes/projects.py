from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import IntegrityError
from database.database import get_db
from dependency import is_authenticated, authorized_role
from models.projects import Project, ProjectMember, RoleEnum
from models.users import User
from schema.project import CreateProject, ProjectList, ListProject
from schema.project_member import AddProjectMember, ProjectMemberResponse
from services.access import require_project
from utils.pagination import paginate

router = APIRouter()


@router.get("/projects", response_model=ProjectList)
def list_projects(limit: int = Query(10, ge=1, le=100), offset: int = Query(0, ge=0),
                  db=Depends(get_db), user=Depends(is_authenticated)):
    query = db.query(Project)
    if user.user_role != "admin":
        query = query.join(ProjectMember).filter(ProjectMember.user_id == user.id)
    total, data = paginate(query.order_by(Project.id.desc()), offset, limit)
    return {"total": total, "data": data}


@router.post("/projects", response_model=ListProject)
def create_project(payload: CreateProject, db=Depends(get_db),
                   user=Depends(authorized_role(["admin", "employee"]))):
    if db.query(Project).filter_by(name=payload.name).first():
        raise HTTPException(409, "Project already exists")
    project = Project(**payload.model_dump(), created_by_id=user.id)
    db.add(project)
    db.flush()
    # The creator becomes the owner in the same transaction.
    db.add(ProjectMember(project_id=project.id, user_id=user.id, role=RoleEnum.OWNER))
    db.commit()
    db.refresh(project)
    return project


@router.get("/projects/{project_id}", response_model=ListProject)
def get_project(project_id: int, db=Depends(get_db), user=Depends(is_authenticated)):
    return require_project(db, project_id, user)


@router.get("/projects/{project_id}/members", response_model=list[ProjectMemberResponse])
def list_members(project_id: int, db=Depends(get_db), user=Depends(is_authenticated)):
    require_project(db, project_id, user)
    return db.query(ProjectMember).filter_by(project_id=project_id).order_by(ProjectMember.id).all()


@router.post("/projects/{project_id}/add-member", response_model=ProjectMemberResponse)
def add_member(project_id: int, payload: AddProjectMember, db=Depends(get_db), user=Depends(is_authenticated)):
    require_project(db, project_id, user, owner_only=True)
    if not db.get(User, payload.user_id):
        raise HTTPException(404, "User not found")
    if db.query(ProjectMember).filter_by(project_id=project_id, user_id=payload.user_id).first():
        raise HTTPException(409, "User already in project")
    member = ProjectMember(project_id=project_id, **payload.model_dump())
    db.add(member)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "User already in project")
    db.refresh(member)
    return member
