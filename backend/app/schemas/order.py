from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator, field_serializer, PositiveInt

from app.models.payment import PaymentMethod, PaymentStatus


class OrderItemCreate(BaseModel):
    menu_item_id: int = Field(...)
    quantity: PositiveInt = Field(...)


class OrderCreate(BaseModel):
    items: list[OrderItemCreate]
    customer_name: str | None = Field(default=None, max_length=255)
    customer_phone: str | None = Field(default=None, max_length=50)
    customer_email: str | None = Field(default=None, max_length=255)
    guest_id: str | None = Field(default=None, max_length=36)  # UUID for guest orders
    payment_method: PaymentMethod = Field(default=PaymentMethod.CASH)

    @field_validator("items")
    @classmethod
    def validate_items(cls, v: list[OrderItemCreate]) -> list[OrderItemCreate]:
        if not v:
            raise ValueError("order must contain at least one item")
        return v


class OrderItemRead(BaseModel):
    id: int
    menu_item_id: int
    name: str | None
    unit_price: Decimal
    quantity: int
    line_total: Decimal

    @field_serializer("unit_price", "line_total")
    def serialize_decimal(self, value: Decimal) -> str:
        """Serialize Decimal to string for JSON compatibility"""
        return str(value)

    model_config = {"from_attributes": True}


class OrderRead(BaseModel):
    id: int
    created_at: datetime
    status: str
    total_amount: Decimal
    customer_name: str | None = None
    customer_phone: str | None = None
    customer_email: str | None = None
    guest_id: str | None = None
    payment_method: str
    payment_status: str
    paid_at: datetime | None = None
    transaction_id: str | None = None
    currency: str = "USD"
    notes: str | None = None
    created_by: str | None = None
    items: list[OrderItemRead]

    @field_serializer("total_amount")
    def serialize_total_amount(self, value: Decimal) -> str:
        """Serialize Decimal to string for JSON compatibility"""
        return str(value)

    model_config = {"from_attributes": True}


class OrderListItem(BaseModel):
    id: int
    created_at: datetime
    status: str
    total_amount: Decimal
    customer_name: str | None = None
    guest_id: str | None = None

    @field_serializer("total_amount")
    def serialize_total_amount(self, value: Decimal) -> str:
        """Serialize Decimal to string for JSON compatibility"""
        return str(value)

    model_config = {"from_attributes": True}


class OrdersListResponse(BaseModel):
    total: int
    items: list[OrderListItem]


class OrderUpdatePayment(BaseModel):
    payment_method: PaymentMethod | None = None
    payment_status: PaymentStatus | None = None
    transaction_id: str | None = Field(default=None, max_length=255)
    paid_at: datetime | None = None
    notes: str | None = None


