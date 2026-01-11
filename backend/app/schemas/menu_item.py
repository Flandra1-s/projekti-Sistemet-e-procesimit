from datetime import datetime
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, Field, field_validator, field_serializer


class MenuItemBase(BaseModel):
    name: str = Field(...)
    category: str = Field(...)
    description: str | None = Field(default=None)
    price: Decimal = Field(...)
    is_available: bool = Field(default=True)

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("name must not be empty")
        return v

    @field_validator("category")
    @classmethod
    def validate_category(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("category must not be empty")
        return v

    @field_validator("price", mode="before")
    @classmethod
    def validate_price(cls, v: Any) -> Decimal:
        """Convert string/float to Decimal, then validate."""
        if isinstance(v, str):
            try:
                v = Decimal(v)
            except (ValueError, TypeError) as e:
                raise ValueError(f"Invalid price format: {v}")
        elif isinstance(v, (int, float)):
            v = Decimal(str(v))
        elif not isinstance(v, Decimal):
            raise ValueError(f"Price must be a number, got {type(v).__name__}")
        
        if v <= 0:
            raise ValueError("price must be greater than zero")
        return v


class MenuItemCreate(MenuItemBase):
    pass


class MenuItemUpdate(BaseModel):
    name: str | None = Field(default=None)
    category: str | None = Field(default=None)
    description: str | None = Field(default=None)
    price: Decimal | None = Field(default=None)
    is_available: bool | None = Field(default=None)

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str | None) -> str | None:
        if v is not None and not v.strip():
            raise ValueError("name must not be empty")
        return v

    @field_validator("category")
    @classmethod
    def validate_category(cls, v: str | None) -> str | None:
        if v is not None and not v.strip():
            raise ValueError("category must not be empty")
        return v

    @field_validator("price")
    @classmethod
    def validate_price(cls, v: Decimal | None) -> Decimal | None:
        if v is not None and v <= 0:
            raise ValueError("price must be greater than zero")
        return v


class MenuItemRead(BaseModel):
    id: int
    name: str
    category: str
    description: str | None
    price: Decimal
    is_available: bool
    image_url: str | None = None
    created_at: datetime
    updated_at: datetime

    @field_serializer("price")
    def serialize_price(self, value: Decimal) -> str:
        """Serialize Decimal to string for JSON compatibility"""
        return str(value)

    @classmethod
    def model_validate(cls, obj: Any, *, strict: bool = False, from_attributes: bool = True, context: dict | None = None) -> "MenuItemRead":
        """Override to map is_active (from model) to is_available (in schema) and safely handle image_url"""
        # If obj is already a dict, validate directly
        if isinstance(obj, dict):
            return super().model_validate(obj, strict=strict, from_attributes=False, context=context)
        
        # For SQLAlchemy models or other objects
        if hasattr(obj, "is_active") and not hasattr(obj, "is_available"):
            try:
                # Safely get image_url
                image_url = None
                try:
                    if hasattr(obj, "image_url"):
                        image_url = getattr(obj, "image_url", None)
                except Exception:
                    # Column might not exist, ignore
                    pass
                
                # Create a simple dict with mapped field
                data = {
                    "id": int(obj.id),
                    "name": str(obj.name),
                    "category": str(obj.category),
                    "description": getattr(obj, "description", None),
                    "price": Decimal(str(obj.price)),  # Ensure Decimal type
                    "is_available": bool(obj.is_active),  # Map is_active -> is_available
                    "image_url": image_url,
                    "created_at": obj.created_at,
                    "updated_at": obj.updated_at,
                }
                return super().model_validate(data, strict=strict, from_attributes=False, context=context)
            except Exception:
                # Fallback: try to add is_available attribute and validate normally
                try:
                    obj.is_available = obj.is_active
                    return super().model_validate(obj, strict=strict, from_attributes=from_attributes, context=context)
                except Exception:
                    # Last resort: use default validation
                    pass
        return super().model_validate(obj, strict=strict, from_attributes=from_attributes, context=context)

    model_config = {"from_attributes": True}


class MenuItemList(BaseModel):
    items: list[MenuItemRead]
    total: int

    model_config = {"from_attributes": True}


