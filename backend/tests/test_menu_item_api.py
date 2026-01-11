from decimal import Decimal

from fastapi.testclient import TestClient


def test_create_and_get_menu_item(client: TestClient) -> None:
    response = client.post(
        "/api/v1/menu-items",
        json={
            "name": "Flat White",
            "category": "coffee",
            "description": "Smooth coffee",
            "price": "3.40",
            "is_available": True,
        },
    )
    assert response.status_code == 201
    data = response.json()
    item_id = data["id"]
    assert data["name"] == "Flat White"

    get_response = client.get(f"/api/v1/menu-items/{item_id}")
    assert get_response.status_code == 200
    get_data = get_response.json()
    assert get_data["id"] == item_id


def test_list_menu_items_with_filters_and_pagination(client: TestClient) -> None:
    for i in range(1, 4):
        client.post(
            "/api/v1/menu-items",
            json={
                "name": f"Test Coffee {i}",
                "category": "coffee",
                "description": None,
                "price": "2.50",
                "is_available": True,
            },
        )

    response = client.get(
        "/api/v1/menu-items",
        params={"category": "coffee", "is_available": True, "page": 1, "page_size": 2},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 3
    assert len(data["items"]) == 2


def test_delete_menu_item(client: TestClient) -> None:
    create_response = client.post(
        "/api/v1/menu-items",
        json={
            "name": "To Delete",
            "category": "coffee",
            "description": None,
            "price": "2.00",
            "is_available": True,
        },
    )
    item_id = create_response.json()["id"]

    delete_response = client.delete(f"/api/v1/menu-items/{item_id}")
    assert delete_response.status_code == 204

    get_response = client.get(f"/api/v1/menu-items/{item_id}")
    assert get_response.status_code == 404


