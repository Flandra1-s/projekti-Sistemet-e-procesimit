from sqlalchemy import Column, DateTime, Integer, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, relationship

from app.db.base import Base
from app.models.payment import PaymentMethod, PaymentStatus


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(255), nullable=True)
    customer_phone = Column(String(50), nullable=True)
    customer_email = Column(String(255), nullable=True)
    guest_id = Column(String(36), nullable=True, index=True)  # UUID for guest orders
    status = Column(String(32), nullable=False, default="NEW", index=True)
    total_amount = Column(Numeric(10, 2), nullable=False, server_default="0")
    
    # Payment fields
    payment_method = Column(String(10), nullable=False, default=PaymentMethod.CASH.value, index=True)
    payment_status = Column(String(10), nullable=False, default=PaymentStatus.UNPAID.value, index=True)
    paid_at = Column(DateTime(timezone=True), nullable=True)
    transaction_id = Column(String(255), nullable=True)
    currency = Column(String(3), nullable=False, default="USD")
    
    # Additional fields
    notes = Column(Text, nullable=True)
    created_by = Column(String(20), nullable=True)  # "guest", "staff", "admin", or user_id

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    order_items: Mapped[list["OrderItem"]] = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan",
    )

    status_history: Mapped[list["OrderStatusHistory"]] = relationship(
        "OrderStatusHistory",
        back_populates="order",
        cascade="all, delete-orphan",
        order_by="OrderStatusHistory.changed_at",
    )

