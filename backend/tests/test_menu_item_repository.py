from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.menu_item import MenuItem
from app.repositories import menu_item as repo


def test_create_and_get_menu_item(db_session: Session) -> None:
    created = repo.create_menu_item(
        db_session,
        name="Espresso",
        category="coffee",
        description="Strong coffee",
        price=Decimal("2.50"),
        is_available=True,
    )

    assert created.id is not None

    fetched = repo.get_menu_item_by_id(db_session, item_id=created.id)
    assert fetched is not None
    assert fetched.name == "Espresso"
    assert fetched.category == "coffee"


def test_list_menu_items_with_filters(db_session: Session) -> None:
    repo.create_menu_item(
        db_session,
        name="Latte",
        category="coffee",
        description=None,
        price=Decimal("3.50"),
        is_available=True,
    )
    repo.create_menu_item(
        db_session,
        name="Tea",
        category="tea",
        description=None,
        price=Decimal("2.00"),
        is_available=False,
    )

    total, items = repo.list_menu_items(
        db_session,
        category="coffee",
        is_available=True,
        offset=0,
        limit=10,
    )

    assert total == 1
    assert len(items) == 1
    assert items[0].name == "Latte"


def test_update_and_delete_menu_item(db_session: Session) -> None:
    created = repo.create_menu_item(
        db_session,
        name="Mocha",
        category="coffee",
        description=None,
        price=Decimal("3.00"),
        is_available=True,
    )

    updated = repo.update_menu_item(
        db_session,
        item=created,
        name="Iced Mocha",
        is_available=False,
    )

    assert updated.name == "Iced Mocha"
    assert updated.is_active is False

    repo.delete_menu_item(db_session, item=updated)

    deleted = db_session.get(MenuItem, updated.id)
    assert deleted is None


