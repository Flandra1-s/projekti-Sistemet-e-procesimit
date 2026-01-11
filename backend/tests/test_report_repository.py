from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.menu_item import MenuItem
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.order_status import OrderStatus
from app.repositories import report as report_repo


def _create_completed_order(
    db_session: Session,
    created_at: date,
    total_amount: Decimal,
) -> None:
    order = Order(
        status=OrderStatus.COMPLETED.value,
        created_at=created_at,
        updated_at=created_at,
        total_amount=total_amount,
    )
    db_session.add(order)
    db_session.commit()


def test_daily_report_aggregation(db_session: Session) -> None:
    today = date.today()
    _create_completed_order(db_session, today, Decimal("10.00"))
    _create_completed_order(db_session, today, Decimal("5.00"))

    rows = report_repo.get_daily_report_range(
        db_session,
        start_date=today,
        end_date=today,
    )

    assert len(rows) == 1
    row = rows[0]
    assert row.order_count == 2
    assert row.total_revenue == Decimal("15.00")


def test_monthly_report_aggregation(db_session: Session) -> None:
    base = date(2025, 1, 15)
    _create_completed_order(db_session, base, Decimal("20.00"))
    _create_completed_order(db_session, base + timedelta(days=10), Decimal("10.00"))

    rows = report_repo.get_monthly_report_range(
        db_session,
        start=date(2025, 1, 1),
        end=date(2025, 1, 31),
    )

    assert len(rows) == 1
    row = rows[0]
    assert row.order_count == 2
    assert row.total_revenue == Decimal("30.00")


