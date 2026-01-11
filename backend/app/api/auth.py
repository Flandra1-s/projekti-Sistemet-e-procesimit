from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.db.deps_auth import get_current_user
from app.schemas.user import Token, UserCreate, UserLogin, UserOut
from app.services import auth as auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=Token, status_code=status.HTTP_200_OK)
def login(
    credentials: UserLogin,
    db: Session = Depends(get_db),
) -> Token:
    """Login and get JWT token."""
    return auth_service.login(db, credentials=credentials)


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(
    user_data: UserCreate,
    db: Session = Depends(get_db),
) -> UserOut:
    """Register a new user."""
    return auth_service.register(db, user_data=user_data)


@router.get("/me", response_model=UserOut)
def get_current_user_info(
    current_user: UserOut = Depends(get_current_user),
) -> UserOut:
    """Get current authenticated user info."""
    return current_user

