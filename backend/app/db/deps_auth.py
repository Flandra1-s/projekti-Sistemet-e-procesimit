from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer, HTTPBearer as OptionalHTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.deps import get_db
from app.models.user_role import UserRole
from app.repositories import user as user_repo
from app.schemas.user import UserOut

security = HTTPBearer()
optional_security = OptionalHTTPBearer(auto_error=False)


def get_current_user(
    token: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> UserOut:
    """Get current authenticated user from JWT token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Decode token
    payload = decode_access_token(token.credentials)
    if payload is None:
        raise credentials_exception

    # Get user_id from token
    user_id: str | None = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    # Get user from database
    try:
        user_id_int = int(user_id)
    except ValueError:
        raise credentials_exception

    user = user_repo.get_user_by_id(db, user_id=user_id_int)
    if user is None:
        raise credentials_exception

    return UserOut.model_validate(user)


def require_role(*, allowed_roles: list[UserRole]):
    """Dependency factory for role-based authorization."""

    def role_checker(current_user: UserOut = Depends(get_current_user)) -> UserOut:
        user_role = UserRole(current_user.role)
        if user_role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {[r.value for r in allowed_roles]}",
            )
        return current_user

    return role_checker


# Convenience dependencies
def require_admin(current_user: UserOut = Depends(require_role(allowed_roles=[UserRole.ADMIN]))) -> UserOut:
    """Require ADMIN role."""
    return current_user


def require_staff(current_user: UserOut = Depends(require_role(allowed_roles=[UserRole.STAFF]))) -> UserOut:
    """Require STAFF role."""
    return current_user


def require_client(current_user: UserOut = Depends(require_role(allowed_roles=[UserRole.CLIENT]))) -> UserOut:
    """Require CLIENT role."""
    return current_user


def require_staff_or_admin(
    current_user: UserOut = Depends(require_role(allowed_roles=[UserRole.STAFF, UserRole.ADMIN]))
) -> UserOut:
    """Require STAFF or ADMIN role."""
    return current_user


def OptionalAuth(
    token: HTTPAuthorizationCredentials | None = Depends(optional_security),
    db: Session = Depends(get_db),
) -> UserOut | None:
    """Optional authentication - returns user if authenticated, None otherwise."""
    if token is None:
        return None
    try:
        # Decode token
        payload = decode_access_token(token.credentials)
        if payload is None:
            return None

        # Get user_id from token
        user_id: str | None = payload.get("sub")
        if user_id is None:
            return None

        # Get user from database
        try:
            user_id_int = int(user_id)
        except ValueError:
            return None

        user = user_repo.get_user_by_id(db, user_id=user_id_int)
        if user is None:
            return None

        return UserOut.model_validate(user)
    except HTTPException:
        return None
