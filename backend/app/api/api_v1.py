from fastapi import APIRouter

from app.api import auth, health, menu_items, orders, reports

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(health.router)
api_router.include_router(menu_items.router)
api_router.include_router(orders.router)
api_router.include_router(reports.router)

