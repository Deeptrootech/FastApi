from fastapi import APIRouter, Depends
from database.database import get_db
from dependency import is_authenticated
from models.comments import Comment
from schema.comment import AddComment, ResponseComment
from services.access import require_issue
from utils.activity_log import create_activity_log

router = APIRouter()


@router.get("/issues/{issue_id}/comments", response_model=list[ResponseComment])
def list_comments(issue_id: int, db=Depends(get_db), user=Depends(is_authenticated)):
    require_issue(db, issue_id, user)
    return db.query(Comment).filter_by(issue_id=issue_id).order_by(Comment.id).all()


@router.post("/issues/{issue_id}/comments", response_model=ResponseComment)
def add_comment(issue_id: int, payload: AddComment, db=Depends(get_db), user=Depends(is_authenticated)):
    require_issue(db, issue_id, user)
    comment = Comment(user_id=user.id, issue_id=issue_id, text=payload.text)
    db.add(comment)
    create_activity_log(issue_id, "comment_added", user.id, f"{user.name} added a comment", db)
    db.commit()
    db.refresh(comment)
    return comment
