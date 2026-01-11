from decimal import Decimal

from fastapi.testclient import TestClient


def _create_menu_item_for_api(client: TestClient) -> int:
    response = client.post(
        "/api/v1/menu-items",
        json={
            "name": "Status API Coffee",
            "category": "coffee",
            "description": None,
            "price": "2.50",
            "is_available": True,
        },
    )
    data = response.json()
    return data["id"]


def _create_order_for_api(client: TestClient) -> int:
    menu_item_id = _create_menu_item_for_api(client)
    response = client.post(
        "/api/v1/orders",
        json={"items": [{"menu_item_id": menu_item_id, "quantity": 1}]},
    )
    data = response.json()
    return data["id"]


def test_patch_status_success(client: TestClient) -> None:
    order_id = _create_order_for_api(client)

    response = client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"new_status": "IN_PROGRESS", "note": "Start preparing"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "IN_PROGRESS"


def test_patch_status_invalid_transition(client: TestClient) -> None:
    order_id = _create_order_for_api(client)

    response = client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"new_status": "COMPLETED"},
    )
    assert response.status_code == 409


def test_get_status_history_sequence(client: TestClient) -> None:
    order_id = _create_order_for_api(client)

    client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"new_status": "IN_PROGRESS", "note": "Start"},
    )
    client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"new_status": "COMPLETED", "note": "Done"},
    )

    response = client.get(f"/api/v1/orders/{order_id}/status-history")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["old_status"] == "NEW"
    assert data[0]["new_status"] == "IN_PROGRESS"
    assert data[1]["new_status"] == "COMPLETED"


