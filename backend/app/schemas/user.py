from pydantic import BaseModel, Field

from app.models.user_role import UserRole


class UserCreate(BaseModel):
    """Schema for creating a new user."""
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    role: UserRole = Field(default=UserRole.CLIENT)


class UserLogin(BaseModel):
    """Schema for user login."""
    username: str = Field(...)
    password: str = Field(...)


class UserOut(BaseModel):
    """Schema for user output (without password)."""
    id: int
    username: str
    role: str

    model_config = {"from_attributes": True}


class Token(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: UserOut

