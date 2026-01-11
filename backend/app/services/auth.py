from datetime import timedelta

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.models.user_role import UserRole
from app.repositories import user as user_repo
from app.schemas.user import Token, UserCreate, UserLogin, UserOut

settings = get_settings()


def authenticate_user(db: Session, *, username: str, password: str) -> UserOut | None:
    """Authenticate a user by username and password."""
    import logging
    logger = logging.getLogger(__name__)
    
    logger.info(f"[Auth] Authenticating user: username='{username}'")
    user = user_repo.get_user_by_username(db, username=username)
    if not user:
        logger.warning(f"[Auth] User not found: username='{username}'")
        return None
    
    logger.info(f"[Auth] User found: id={user.id}, username='{user.username}', role={user.role}")
    password_valid = verify_password(password, user.password_hash)
    if not password_valid:
        logger.warning(f"[Auth] Password verification failed for user: username='{username}'")
        return None
    
    logger.info(f"[Auth] Authentication successful for user: username='{username}', role={user.role}")
    return UserOut.model_validate(user)


def login(db: Session, *, credentials: UserLogin) -> Token:
    """Login user and return JWT token."""
    import logging
    logger = logging.getLogger(__name__)
    
    logger.info(f"[Auth] Login attempt for username: '{credentials.username}'")
    user = authenticate_user(db, username=credentials.username, password=credentials.password)
    if not user:
        logger.warning(f"[Auth] Login failed: Incorrect username or password for '{credentials.username}'")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create JWT token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role},
        expires_delta=access_token_expires,
    )

    logger.info(f"[Auth] Login successful: username='{user.username}', role={user.role}, token_created=True")
    return Token(access_token=access_token, token_type="bearer", user=user)


def register(db: Session, *, user_data: UserCreate) -> UserOut:
    """Register a new user."""
    # Check if username already exists
    existing_user = user_repo.get_user_by_username(db, username=user_data.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username already registered",
        )

    # Create user
    password_hash = get_password_hash(user_data.password)
    user = user_repo.create_user(
        db,
        username=user_data.username,
        password_hash=password_hash,
        role=user_data.role,
    )

    return UserOut.model_validate(user)

