from decimal import Decimal

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.schemas.menu_item import MenuItemCreate, MenuItemUpdate
from app.services import menu_item as service


def test_create_valid_menu_item(db_session: Session) -> None:
    data = MenuItemCreate(
        name="Cappuccino",
        category="coffee",
        description=None,
        price=Decimal("3.20"),
        is_available=True,
    )

    result = service.create_menu_item(db_session, data=data)

    assert result.id is not None
    assert result.name == "Cappuccino"


def test_reject_invalid_price(db_session: Session) -> None:
    with pytest.raises(ValueError):
        MenuItemCreate(
            name="Cheap Coffee",
            category="coffee",
            description=None,
            price=Decimal("0.00"),
            is_available=True,
        )


def test_update_menu_item(db_session: Session) -> None:
    created = service.create_menu_item(
        db_session,
        data=MenuItemCreate(
            name="Americano",
            category="coffee",
            description=None,
            price=Decimal("2.80"),
            is_available=True,
        ),
    )

    updated = service.update_menu_item(
        db_session,
        item_id=created.id,
        data=MenuItemUpdate(
            name="Iced Americano",
        ),
    )

    assert updated.name == "Iced Americano"


def test_get_menu_item_not_found(db_session: Session) -> None:
    with pytest.raises(HTTPException) as exc_info:
        service.get_menu_item(db_session, item_id=9999)

    assert exc_info.value.status_code == 404


