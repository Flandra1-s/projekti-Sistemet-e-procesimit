from datetime import date

from decimal import Decimal
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.order_status import OrderStatus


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


def test_get_daily_single_date(client: TestClient, db_session: Session) -> None:
    today = date(2025, 1, 1)
    _create_completed_order(db_session, today, Decimal("10.00"))

    response = client.get("/api/v1/reports/daily", params={"date": "2025-01-01"})
    assert response.status_code == 200
    data = response.json()
    assert data["order_count"] == 1
    assert data["total_revenue"] == "10.00"


def test_get_daily_range(client: TestClient, db_session: Session) -> None:
    base = date(2025, 1, 1)
    _create_completed_order(db_session, base, Decimal("10.00"))
    _create_completed_order(db_session, base.replace(day=2), Decimal("5.00"))

    response = client.get(
        "/api/v1/reports/daily",
        params={"start_date": "2025-01-01", "end_date": "2025-01-02"},
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data["items"]) == 2


def test_get_monthly_single_month(client: TestClient, db_session: Session) -> None:
    base = date(2025, 1, 15)
    _create_completed_order(db_session, base, Decimal("20.00"))

    response = client.get(
        "/api/v1/reports/monthly",
        params={"year": 2025, "month": 1},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["order_count"] == 1
    assert data["total_revenue"] == "20.00"


def test_empty_dataset_returns_zero(client: TestClient) -> None:
    response = client.get("/api/v1/reports/daily", params={"date": "2030-01-01"})
    assert response.status_code == 200
    data = response.json()
    assert data["order_count"] == 0
    assert data["total_revenue"] == "0"


