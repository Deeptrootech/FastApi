from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session

from authentication.jwt_auth import create_jwt_access_token
from database.database import get_db
from models.users import User, UserRoleEnum
from schema.user import RegisterUser, LoginUser
from utils.email_service import EmailService
from utils.hashing import verify_password, get_password_hash
from dependency import is_authenticated
from schema.user import ResponseUser

router = APIRouter()


@router.post("/auth/login")
def login(background_tasks: BackgroundTasks, payload: LoginUser, db=Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Email")
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid password")
    email_service = EmailService()
    background_tasks.add_task(
        email_service.send_email,
        to="dhaval.gojiya@trootech.com",
        subject="Registration Successful",
        body="You have successfully registered."
    )
    access_token = create_jwt_access_token({"email": payload.email})
    return {"token": access_token}


@router.post("/auth/register")
def register(background_tasks: BackgroundTasks, payload: RegisterUser, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    hashed_password = get_password_hash(payload.password)
    user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=hashed_password,
        # Public registration must never allow a user to make themselves admin.
        user_role=UserRoleEnum.EMPLOYEE
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    email_service = EmailService()
    background_tasks.add_task(
        email_service.send_email,
        to=user.email,
        subject="Registration Successful",
        body="You have successfully registered."
    )

    return {
        "message": "Register successful",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


@router.get("/auth/me", response_model=ResponseUser)
def current_user(user=Depends(is_authenticated)):
    return user


@router.get("/users", response_model=list[ResponseUser], dependencies=[Depends(is_authenticated)])
def list_users(db=Depends(get_db)):
    users = db.query(User).all()
    return users
