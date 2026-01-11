from decimal import Decimal

from fastapi.testclient import TestClient

from app.models.menu_item import MenuItem
from app.db.base import Base


def _create_menu_item_for_api(client: TestClient) -> int:
    response = client.post(
        "/api/v1/menu-items",
        json={
            "name": "API Coffee",
            "category": "coffee",
            "description": None,
            "price": "2.50",
            "is_available": True,
        },
    )
    data = response.json()
    return data["id"]


def test_post_order_success(client: TestClient) -> None:
    menu_item_id = _create_menu_item_for_api(client)

    response = client.post(
        "/api/v1/orders",
        json={
            "items": [
                {"menu_item_id": menu_item_id, "quantity": 2},
            ]
        },
    )

    assert response.status_code == 201
    data = response.json()
    assert data["id"] is not None
    assert data["total_amount"] == "5.00"
    assert len(data["items"]) == 1


def test_get_order_details(client: TestClient) -> None:
    menu_item_id = _create_menu_item_for_api(client)

    create_response = client.post(
        "/api/v1/orders",
        json={
            "items": [
                {"menu_item_id": menu_item_id, "quantity": 1},
            ]
        },
    )
    order_id = create_response.json()["id"]

    get_response = client.get(f"/api/v1/orders/{order_id}")
    assert get_response.status_code == 200
    data = get_response.json()
    assert data["id"] == order_id
    assert len(data["items"]) == 1


def test_list_orders_pagination(client: TestClient) -> None:
    menu_item_id = _create_menu_item_for_api(client)

    for _ in range(3):
        client.post(
            "/api/v1/orders",
            json={
                "items": [
                    {"menu_item_id": menu_item_id, "quantity": 1},
                ]
            },
        )

    response = client.get("/api/v1/orders", params={"page": 1, "page_size": 2})
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 3
    assert len(data["items"]) == 2


