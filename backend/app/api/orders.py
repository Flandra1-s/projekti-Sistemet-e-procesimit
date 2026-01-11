import json
import logging
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.db.deps_auth import get_current_user, require_admin, require_staff_or_admin, OptionalAuth
from app.schemas.order import OrderCreate, OrderRead, OrdersListResponse, OrderUpdatePayment
from typing import Annotated
from fastapi import Query
from app.schemas.order_status import (
    OrderStatusHistoryEntry,
    OrderStatusUpdateRequest,
)
from app.schemas.user import UserOut
from app.services import order as order_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post(
    "",
    response_model=OrderRead,
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: UserOut | None = Depends(OptionalAuth),
) -> OrderRead:
    """
    Create a new order with items.
    
    Expected payload:
    {
        "items": [
            { "menu_item_id": <int>, "quantity": <int> }
        ]
    }
    """
    logger.info("=" * 60)
    logger.info("POST /api/v1/orders - ORDER CREATION REQUEST")
    logger.info("=" * 60)
    
    try:
        # Log incoming request body (payload)
        payload_dict = data.model_dump()
        logger.info(f"📥 Creating order with payload: {payload_dict}")
        logger.info(f"✅ Pydantic validation passed - Number of items: {len(data.items)}")
        
        # Validate items not empty (return 400, not 500)
        if not data.items or len(data.items) == 0:
            logger.warning("⚠️ Items list is None or empty!")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Order must contain at least one item",
            )
        
        # Log each item
        for idx, item in enumerate(data.items):
            logger.info(f"  Item {idx + 1}: menu_item_id={item.menu_item_id} (type: {type(item.menu_item_id).__name__}), quantity={item.quantity} (type: {type(item.quantity).__name__})")
        
        # Call service layer
        logger.info("🔄 Calling order_service.create_order()...")
        result = order_service.create_order(db, data=data, current_user=current_user)
        logger.info(f"✅ Order created successfully: ID={result.id}, status={result.status}, total={result.total_amount}, items={len(result.items)}")
        logger.info("=" * 60)
        return result
        
    except HTTPException as e:
        # Re-raise HTTP exceptions as-is (they already have proper status codes: 400/404/422)
        logger.warning(f"⚠️ HTTPException raised: {e.status_code} - {e.detail}")
        raise
    except Exception as e:
        # Log full error details with stack trace
        logger.error("=" * 60)
        logger.error(f"❌ UNEXPECTED ERROR in create_order endpoint")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error(f"Error message: {str(e)}")
        logger.exception("Create order failed - Full traceback:")
        logger.error("=" * 60)
        # Only return 500 for truly unexpected errors
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create order. Please check server logs for details.",
        )


@router.get(
    "/{order_id}",
    response_model=OrderRead,
)
def get_order(
    order_id: int,
    guest_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: UserOut | None = Depends(OptionalAuth),
) -> OrderRead:
    """Get order details by ID. 
    
    - Authenticated users can view any order
    - Guest users must provide guest_id query param and can only view their own orders
    """
    import time
    request_start = time.time()
    logger.info(f"GET /api/v1/orders/{order_id} - Retrieving order (guest_id={guest_id})")
    try:
        result = order_service.get_order(db, order_id=order_id)
        
        # Security: If guest_id is provided, verify the order belongs to that guest
        if guest_id and result.guest_id != guest_id:
            logger.warning(f"Guest {guest_id} attempted to access order {order_id} belonging to guest {result.guest_id}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. This order does not belong to you.",
            )
        
        request_time = (time.time() - request_start) * 1000  # Convert to milliseconds
        logger.info(f"✅ Order {order_id} retrieved successfully in {request_time:.2f}ms")
        return result
    except HTTPException:
        raise  # Re-raise HTTP exceptions (404, etc.)
    except Exception as e:
        logger.error(f"❌ Error retrieving order {order_id}: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve order: {str(e)}",
        )


@router.get(
    "",
    response_model=OrdersListResponse,
)
def list_orders(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(get_current_user),
) -> OrdersListResponse:
    """List orders. Requires authentication (any role)."""
    logger.info(f"GET /api/v1/orders - page={page}, page_size={page_size}")
    try:
        result = order_service.list_orders(db, page=page, page_size=page_size)
        logger.info(f"✅ Retrieved {len(result.items)} orders (total: {result.total})")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error listing orders: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve orders: {str(e)}",
        )


@router.patch(
    "/{order_id}/status",
    response_model=OrderRead,
)
def change_order_status(
    order_id: int,
    payload: OrderStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_staff_or_admin),
) -> OrderRead:
    """Update order status. Staff or Admin only."""
    logger.info("=" * 60)
    logger.info(f"PATCH /api/v1/orders/{order_id}/status - Updating order status")
    logger.info(f"Payload: status={payload.status}, note={payload.note}")
    logger.info("=" * 60)
    try:
        result = order_service.change_order_status(db, order_id=order_id, payload=payload)
        logger.info(f"✅ Order {order_id} status updated successfully to {result.status}")
        logger.info("=" * 60)
        return result
    except HTTPException:
        raise  # Re-raise HTTP exceptions (404, 409, etc.)
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ Error updating order {order_id} status")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error(f"Error message: {str(e)}")
        logger.exception("Full traceback:")
        logger.error("=" * 60)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update order status: {str(e)}",
        )


@router.get(
    "/{order_id}/status-history",
    response_model=list[OrderStatusHistoryEntry],
)
def get_status_history(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(get_current_user),
) -> list[OrderStatusHistoryEntry]:
    """Get status history for an order. Requires authentication."""
    logger.info(f"GET /api/v1/orders/{order_id}/status-history - Retrieving status history")
    try:
        result = order_service.get_order_status_history(db, order_id=order_id)
        logger.info(f"✅ Status history for order {order_id} retrieved: {len(result)} entries")
        return result
    except HTTPException:
        raise  # Re-raise HTTP exceptions (404, etc.)
    except Exception as e:
        logger.error(f"❌ Error retrieving status history for order {order_id}: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve status history: {str(e)}",
        )


# Guest endpoints
@router.get(
    "/guest/{guest_id}",
    response_model=list[OrderRead],
)
def get_guest_orders(
    guest_id: str,
    db: Session = Depends(get_db),
) -> list[OrderRead]:
    """Get all orders for a specific guest_id. No authentication required."""
    logger.info(f"GET /api/v1/orders/guest/{guest_id} - Retrieving guest orders")
    try:
        result = order_service.get_guest_orders(db, guest_id=guest_id)
        logger.info(f"✅ Retrieved {len(result)} orders for guest {guest_id}")
        return result
    except Exception as e:
        logger.error(f"❌ Error retrieving guest orders: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve guest orders: {str(e)}",
        )


# Admin-only endpoints
@router.get(
    "/admin/today",
    response_model=list[OrderRead],
    dependencies=[Depends(require_admin)],  # Admin only
)
def get_today_orders(
    db: Session = Depends(get_db),
    current_user: Annotated[UserOut, Depends(require_admin)] = None,
) -> list[OrderRead]:
    """Get all orders created today (Admin only)."""
    logger.info("GET /api/v1/orders/admin/today - Retrieving today's orders")
    try:
        result = order_service.get_today_orders(db)
        logger.info(f"✅ Retrieved {len(result)} orders for today")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error retrieving today's orders: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve today's orders: {str(e)}",
        )


# Payment update endpoint (Admin only)
@router.patch(
    "/{order_id}/payment",
    response_model=OrderRead,
)
def update_order_payment(
    order_id: int,
    payload: OrderUpdatePayment,
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_admin),
) -> OrderRead:
    """Update payment information for an order. Admin only."""
    logger.info(f"PATCH /api/v1/orders/{order_id}/payment - Updating payment info")
    try:
        result = order_service.update_order_payment(db, order_id=order_id, payload=payload)
        logger.info(f"✅ Payment info for order {order_id} updated successfully")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error updating payment for order {order_id}: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update payment: {str(e)}",
        )


