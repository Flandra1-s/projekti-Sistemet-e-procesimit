from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict

from app.models.order_status import OrderStatus


class OrderStatusUpdateRequest(BaseModel):
    status: OrderStatus = Field(...)
    note: str | None = Field(default=None)
    
    model_config = ConfigDict(
        populate_by_name=True,  # Allow both field name and alias
    )


class OrderStatusHistoryEntry(BaseModel):
    id: int
    old_status: str | None
    new_status: str
    note: str | None
    changed_at: datetime

    model_config = ConfigDict(from_attributes=True)
