from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.menu_item import MenuItem
from app.repositories import order as order_repo


def test_create_and_get_order_with_items(db_session: Session) -> None:
    menu_item = MenuItem(
        name="Repo Coffee",
        category="coffee",
        description=None,
        price=Decimal("2.50"),
        is_active=True,
    )
    db_session.add(menu_item)
    db_session.commit()
    db_session.refresh(menu_item)

    order = order_repo.create_order(db_session)
    order_repo.create_order_items(
        db_session,
        order=order,
        items=[(menu_item.id, Decimal("2.50"), 2)],
    )
    db_session.commit()

    fetched = order_repo.get_order_by_id(db_session, order_id=order.id)
    assert fetched is not None
    assert len(fetched.order_items) == 1
    assert fetched.order_items[0].quantity == 2


