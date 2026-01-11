from decimal import Decimal

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.menu_item import MenuItem
from app.schemas.order import OrderCreate, OrderItemCreate
from app.services import order as order_service


def _create_menu_item(db_session: Session, name: str, price: str = "2.50") -> MenuItem:
    item = MenuItem(
        name=name,
        category="coffee",
        description=None,
        price=Decimal(price),
        is_active=True,
    )
    db_session.add(item)
    db_session.commit()
    db_session.refresh(item)
    return item


def test_create_order_computes_totals(db_session: Session) -> None:
    item = _create_menu_item(db_session, "Service Coffee", price="3.00")

    data = OrderCreate(
        items=[
            OrderItemCreate(menu_item_id=item.id, quantity=2),
        ]
    )

    result = order_service.create_order(db_session, data=data)

    assert result.total_amount == Decimal("6.00")
    assert len(result.items) == 1
    assert result.items[0].line_total == Decimal("6.00")


def test_reject_empty_order(db_session: Session) -> None:
    with pytest.raises(HTTPException) as exc_info:
        order_service.create_order(
            db_session,
            data=OrderCreate(items=[]),
        )

    assert exc_info.value.status_code == 400


def test_reject_invalid_quantity(db_session: Session) -> None:
    item = _create_menu_item(db_session, "Quantity Coffee")

    with pytest.raises(HTTPException) as exc_info:
        order_service.create_order(
            db_session,
            data=OrderCreate(
                items=[
                    OrderItemCreate(menu_item_id=item.id, quantity=0),
                ]
            ),
        )

    assert exc_info.value.status_code == 400


def test_reject_non_existing_menu_item(db_session: Session) -> None:
    with pytest.raises(HTTPException) as exc_info:
        order_service.create_order(
            db_session,
            data=OrderCreate(
                items=[
                    OrderItemCreate(menu_item_id=9999, quantity=1),
                ]
            ),
        )

    assert exc_info.value.status_code == 404


