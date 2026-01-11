from decimal import Decimal

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.menu_item import MenuItem
from app.models.order_status import OrderStatus
from app.schemas.order import OrderCreate, OrderItemCreate
from app.schemas.order_status import OrderStatusUpdateRequest
from app.services import order as order_service


def _create_menu_item(db_session: Session, name: str) -> MenuItem:
    item = MenuItem(
        name=name,
        category="coffee",
        description=None,
        price=Decimal("2.50"),
        is_active=True,
    )
    db_session.add(item)
    db_session.commit()
    db_session.refresh(item)
    return item


def _create_order(db_session: Session) -> int:
    item = _create_menu_item(db_session, "Status Coffee")
    order = order_service.create_order(
        db_session,
        data=OrderCreate(
            items=[OrderItemCreate(menu_item_id=item.id, quantity=1)],
        ),
    )
    return order.id


def test_valid_transitions(db_session: Session) -> None:
    order_id = _create_order(db_session)

    updated = order_service.change_order_status(
        db_session,
        order_id=order_id,
        payload=OrderStatusUpdateRequest(new_status=OrderStatus.IN_PROGRESS),
    )
    assert updated.status == OrderStatus.IN_PROGRESS.value

    updated = order_service.change_order_status(
        db_session,
        order_id=order_id,
        payload=OrderStatusUpdateRequest(new_status=OrderStatus.COMPLETED),
    )
    assert updated.status == OrderStatus.COMPLETED.value


def test_invalid_transition_new_to_completed(db_session: Session) -> None:
    order_id = _create_order(db_session)

    with pytest.raises(HTTPException) as exc_info:
        order_service.change_order_status(
            db_session,
            order_id=order_id,
            payload=OrderStatusUpdateRequest(new_status=OrderStatus.COMPLETED),
        )

    assert exc_info.value.status_code == 409


def test_invalid_transition_from_completed(db_session: Session) -> None:
    order_id = _create_order(db_session)

    order_service.change_order_status(
        db_session,
        order_id=order_id,
        payload=OrderStatusUpdateRequest(new_status=OrderStatus.IN_PROGRESS),
    )
    order_service.change_order_status(
        db_session,
        order_id=order_id,
        payload=OrderStatusUpdateRequest(new_status=OrderStatus.COMPLETED),
    )

    with pytest.raises(HTTPException):
        order_service.change_order_status(
            db_session,
            order_id=order_id,
            payload=OrderStatusUpdateRequest(new_status=OrderStatus.IN_PROGRESS),
        )


def test_same_status_update_rejected(db_session: Session) -> None:
    order_id = _create_order(db_session)

    with pytest.raises(HTTPException) as exc_info:
        order_service.change_order_status(
            db_session,
            order_id=order_id,
            payload=OrderStatusUpdateRequest(new_status=OrderStatus.NEW),
        )

    assert exc_info.value.status_code == 409


