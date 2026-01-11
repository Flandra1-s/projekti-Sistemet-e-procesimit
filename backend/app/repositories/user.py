from sqlalchemy.orm import Session

from app.models.user import User
from app.models.user_role import UserRole


def get_user_by_username(db: Session, *, username: str) -> User | None:
    """Get user by username."""
    return db.query(User).filter(User.username == username).first()


def get_user_by_id(db: Session, *, user_id: int) -> User | None:
    """Get user by ID."""
    return db.get(User, user_id)


def create_user(
    db: Session,
    *,
    username: str,
    password_hash: str,
    role: UserRole = UserRole.CLIENT,
) -> User:
    """Create a new user."""
    user = User(
        username=username,
        password_hash=password_hash,
        role=role.value,
    )
    db.add(user)
    db.flush()
    return user

