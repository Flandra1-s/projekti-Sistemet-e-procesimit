from collections.abc import Sequence

from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.order_status_history import OrderStatusHistory


def get_order_status(db: Session, *, order_id: int) -> str | None:
    order = db.get(Order, order_id)
    if order is None:
        return None
    return order.status


def update_order_status(
    db: Session,
    *,
    order_id: int,
    new_status: str,
) -> Order | None:
    order = db.get(Order, order_id)
    if order is None:
        return None
    order.status = new_status
    db.add(order)
    db.flush()
    return order


def add_status_history_entry(
    db: Session,
    *,
    order_id: int,
    old_status: str | None,
    new_status: str,
    note: str | None,
) -> OrderStatusHistory:
    entry = OrderStatusHistory(
        order_id=order_id,
        from_status=old_status,
        to_status=new_status,
        note=note,
    )
    db.add(entry)
    db.flush()
    return entry


def get_status_history(
    db: Session,
    *,
    order_id: int,
) -> Sequence[OrderStatusHistory]:
    stmt: Select = (
        select(OrderStatusHistory)
        .where(OrderStatusHistory.order_id == order_id)
        .order_by(OrderStatusHistory.changed_at.asc())
    )
    return db.execute(stmt).scalars().all()


