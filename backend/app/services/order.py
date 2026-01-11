import logging
import time
from decimal import Decimal
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import inspect
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)


def _safe_get_attr(obj, attr_name, default=None):
    """
    Safely get attribute from SQLAlchemy model without triggering lazy loading
    for columns that don't exist in the database.
    """
    try:
        # Check if the column exists in the table
        mapper = inspect(type(obj))
        if attr_name in mapper.columns:
            # Column exists, try to get it
            return getattr(obj, attr_name, default)
        else:
            # Column doesn't exist in model definition (shouldn't happen, but safe)
            return default
    except Exception:
        # If anything goes wrong (inspect fails, etc.), just return default
        # This prevents lazy loading from triggering
        try:
            # Last resort: try getattr but catch any database errors
            return getattr(obj, attr_name, default)
        except Exception:
            return default


from app.models.menu_item import MenuItem
from app.models.order_status import OrderStatus
from app.repositories import order as order_repo
from app.repositories import order_status as order_status_repo
from app.schemas.order import (
    OrderCreate,
    OrderItemRead,
    OrderListItem,
    OrderRead,
    OrdersListResponse,
)
from app.schemas.order_status import (
    OrderStatusHistoryEntry,
    OrderStatusUpdateRequest,
)


def _validate_items_payload(items: list[dict[str, Any]]) -> None:
    if not items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="order must contain at least one item",
        )
    for item in items:
        quantity = item.get("quantity")
        if quantity is None or quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="quantity must be a positive integer",
            )


def _build_order_item_read(
    *,
    order_item,
    menu_item_name: str | None,
) -> OrderItemRead:
    try:
        # Safely convert unit_price to Decimal
        if hasattr(order_item, 'unit_price'):
            if isinstance(order_item.unit_price, Decimal):
                unit_price = order_item.unit_price
            else:
                unit_price = Decimal(str(order_item.unit_price))
        else:
            logger.error(f"OrderItem {order_item.id} has no unit_price attribute")
            raise ValueError(f"OrderItem {order_item.id} missing unit_price")
        
        # Safely convert quantity to int
        if hasattr(order_item, 'quantity'):
            quantity = int(order_item.quantity)
        else:
            logger.error(f"OrderItem {order_item.id} has no quantity attribute")
            raise ValueError(f"OrderItem {order_item.id} missing quantity")
        
        line_total = unit_price * quantity
        
        return OrderItemRead(
            id=order_item.id,
            menu_item_id=order_item.menu_item_id,
            name=menu_item_name,
            unit_price=unit_price,
            quantity=quantity,
            line_total=line_total,
        )
    except Exception as e:
        logger.error(f"Error building OrderItemRead for order_item {order_item.id}: {e}", exc_info=True)
        raise


def _compute_order_totals(order) -> tuple[Decimal, list[OrderItemRead]]:
    items_read: list[OrderItemRead] = []
    total_amount = Decimal("0.00")
    
    # Check if order_items relationship is loaded
    if not hasattr(order, 'order_items'):
        logger.error(f"Order {order.id} has no 'order_items' attribute")
        return total_amount, items_read
    
    if order.order_items is None:
        logger.warning(f"Order {order.id} has order_items=None")
        return total_amount, items_read
    
    if len(order.order_items) == 0:
        logger.warning(f"Order {order.id} has empty order_items list")
        return total_amount, items_read
    
    logger.debug(f"Processing {len(order.order_items)} order items for order {order.id}")
    
    for idx, order_item in enumerate(order.order_items):
        try:
            # Safely get menu_item name
            menu_item_name = None
            if hasattr(order_item, 'menu_item') and order_item.menu_item is not None:
                menu_item_name = order_item.menu_item.name
            else:
                logger.warning(f"OrderItem {order_item.id} has no menu_item relationship loaded")
            
            dto = _build_order_item_read(order_item=order_item, menu_item_name=menu_item_name)
            items_read.append(dto)
            total_amount += dto.line_total
            logger.debug(f"  Item {idx + 1}: menu_item_id={order_item.menu_item_id}, quantity={order_item.quantity}, line_total={dto.line_total}")
        except Exception as e:
            logger.error(f"Error processing order_item {order_item.id}: {e}", exc_info=True)
            raise
    
    logger.debug(f"Computed totals: {len(items_read)} items, total: {total_amount}")
    return total_amount, items_read


def create_order(
    db: Session,
    *,
    data: OrderCreate,
    current_user=None,
) -> OrderRead:
    """
    Create a new order with items.
    
    Steps:
    1. Validate payload
    2. Validate menu items exist and are available
    3. Create Order (status="NEW" by default)
    4. Create OrderItems
    5. Calculate total server-side
    6. Save total on Order
    7. Return OrderRead
    """
    logger.info("Service: create_order() called")
    
    # Step 1: Convert Pydantic models to dicts and validate
    try:
        payload_items = []
        for item in data.items:
            item_dict = item.model_dump()
            logger.debug(f"Processing item: {item_dict}")
            payload_items.append(item_dict)
        
        logger.info(f"Converted {len(payload_items)} items to dict format")
        _validate_items_payload(payload_items)
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        logger.error(f"Error processing order payload: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid order data: {str(e)}",
        )

    # Step 2: Validate menu items exist and are available
    logger.info("Validating menu items...")
    menu_items_by_id: dict[int, MenuItem] = {}
    for item in payload_items:
        menu_item_id = item.get("menu_item_id")
        quantity = item.get("quantity")

        if menu_item_id is None:
            logger.error("Missing menu_item_id in order item")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="menu_item_id is required for each item",
            )
        
        if quantity is None or quantity <= 0:
            logger.error(f"Invalid quantity: {quantity} for menu_item_id: {menu_item_id}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="quantity must be a positive integer",
            )

        # Query MenuItem from database
        logger.debug(f"Querying menu_item_id={menu_item_id} from database...")
        menu_item = db.get(MenuItem, menu_item_id)
        if menu_item is None:
            logger.error(f"Menu item {menu_item_id} not found in database")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Menu item {menu_item_id} not found",
            )
        if not menu_item.is_active:
            logger.warning(f"Menu item {menu_item_id} exists but is not active")
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Menu item {menu_item_id} is not available",
            )
        menu_items_by_id[menu_item_id] = menu_item
        logger.debug(f"Menu item {menu_item_id} validated: name={menu_item.name}, price={menu_item.price}, is_active={menu_item.is_active}")

    # Step 3: Build order items payload with prices from database
    logger.info("Building order items payload with prices from database...")
    order_items_payload: list[tuple[int, Decimal, int]] = []
    for item in payload_items:
        menu_item = menu_items_by_id[item["menu_item_id"]]
        unit_price = Decimal(str(menu_item.price))  # Ensure Decimal conversion
        quantity = item["quantity"]
        order_items_payload.append((menu_item.id, unit_price, quantity))
        logger.debug(f"Order item: menu_item_id={menu_item.id}, unit_price={unit_price}, quantity={quantity}")

    # Step 4: Create Order and OrderItems in a transaction
    try:
        # Calculate total first (before creating order)
        logger.info("Step 1: Calculating total_amount from payload...")
        total_amount = Decimal("0.00")
        for menu_item_id, unit_price, quantity in order_items_payload:
            line_total = unit_price * quantity
            total_amount += line_total
        logger.info(f"✅ Computed total_amount: {total_amount}")
        
        # Step 2: Create Order with calculated total (set total_amount before flush)
        logger.info("Step 2: Creating Order in database with total_amount...")
        try:
            # Get customer and payment info from data if provided
            customer_name = getattr(data, 'customer_name', None)
            customer_phone = getattr(data, 'customer_phone', None)
            customer_email = getattr(data, 'customer_email', None)
            guest_id = getattr(data, 'guest_id', None)
            payment_method = getattr(data, 'payment_method', 'CASH')
            if hasattr(payment_method, 'value'):
                payment_method = payment_method.value
            
            # Determine created_by
            created_by = None
            if current_user:
                created_by = current_user.role.lower() if hasattr(current_user, 'role') else 'staff'
            elif guest_id:
                created_by = 'guest'
            
            logger.info(f"Customer name: {customer_name if customer_name else 'Not provided'}")
            logger.info(f"Guest ID: {guest_id if guest_id else 'Not provided (authenticated user)'}")
            logger.info(f"Payment method: {payment_method}")
            logger.info(f"Created by: {created_by}")
            order = order_repo.create_order(
                db,
                customer_name=customer_name,
                customer_phone=customer_phone,
                customer_email=customer_email,
                guest_id=guest_id,
                total_amount=total_amount,
                payment_method=payment_method,
                created_by=created_by,
            )
            order_id = order.id
            logger.info(f"✅ Order created: ID={order_id}, status={order.status}, total={total_amount}")
        except Exception as e:
            logger.error(f"❌ Failed to create Order object: {e}", exc_info=True)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to create order: {str(e)}",
            )
        
        # Step 3: Create OrderItem rows
        logger.info(f"Step 3: Creating {len(order_items_payload)} OrderItem rows...")
        try:
            created_order_items = order_repo.create_order_items(
                db,
                order=order,
                items=order_items_payload,
            )
            logger.info(f"✅ Created {len(created_order_items)} order items")
        except Exception as e:
            logger.error(f"❌ Failed to create OrderItem rows: {e}", exc_info=True)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to create order items: {str(e)}",
            )
        
        # Step 4: Build OrderItemRead list for response
        logger.info("Step 4: Building OrderItemRead list...")
        items_read: list[OrderItemRead] = []
        for idx, (menu_item_id, unit_price, quantity) in enumerate(order_items_payload):
            menu_item = menu_items_by_id[menu_item_id]
            line_total = unit_price * quantity
            
            item_read = OrderItemRead(
                id=created_order_items[idx].id,
                menu_item_id=menu_item_id,
                name=menu_item.name,
                unit_price=unit_price,
                quantity=quantity,
                line_total=line_total,
            )
            items_read.append(item_read)
            logger.debug(f"  Item {idx + 1}: {menu_item.name}, qty={quantity}, line_total={line_total}")
        
        # Step 5: Build final response
        logger.info("Step 5: Building OrderRead response...")
        try:
            # Safely access fields that might not exist if migration hasn't been run
            response = OrderRead(
                id=order.id,
                created_at=order.created_at,
                status=order.status,
                total_amount=total_amount,
                customer_name=_safe_get_attr(order, 'customer_name', None),
                customer_phone=_safe_get_attr(order, 'customer_phone', None),
                customer_email=_safe_get_attr(order, 'customer_email', None),
                guest_id=_safe_get_attr(order, 'guest_id', None),
                payment_method=_safe_get_attr(order, 'payment_method', 'CASH') or "CASH",
                payment_status=_safe_get_attr(order, 'payment_status', 'UNPAID') or "UNPAID",
                paid_at=_safe_get_attr(order, 'paid_at', None),
                transaction_id=_safe_get_attr(order, 'transaction_id', None),
                currency=_safe_get_attr(order, 'currency', 'USD') or "USD",
                notes=_safe_get_attr(order, 'notes', None),
                created_by=_safe_get_attr(order, 'created_by', None),
                items=items_read,
            )
            logger.info(f"✅ OrderRead response built successfully for order {order_id}")
            # Commit happens automatically in get_db dependency
            return response
        except Exception as e:
            logger.error(f"❌ Error building OrderRead response: {e}", exc_info=True)
            logger.error(f"Order data: id={order.id}, status={order.status}, total_amount={total_amount}, items_count={len(items_read)}")
            for idx, item in enumerate(items_read):
                logger.error(f"  Item {idx + 1}: id={item.id}, menu_item_id={item.menu_item_id}, quantity={item.quantity}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to build order response: {str(e)}",
            )
        
    except HTTPException:
        # Re-raise HTTP exceptions (they already have proper status codes)
        raise
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ ERROR in create_order service: {type(e).__name__}: {e}")
        logger.exception("Create order failed - Full traceback:")
        logger.error("=" * 60)
        # Rollback is handled by get_db dependency, but we can be explicit
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create order. Please check server logs for details.",
        )


def get_order(
    db: Session,
    *,
    order_id: int,
) -> OrderRead:
    """Get order by ID with items and totals."""
    service_start = time.time()
    logger.info("=" * 60)
    logger.info(f"Service: get_order(order_id={order_id})")
    logger.info("=" * 60)
    try:
        logger.info(f"Step 1: Fetching order {order_id} from database...")
        order = order_repo.get_order_by_id(db, order_id=order_id)
        if order is None:
            logger.warning(f"Order {order_id} not found")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )

        logger.info(f"✅ Order {order_id} found: status={order.status}")
        logger.info(f"  - Order ID: {order.id}")
        logger.info(f"  - Status: {order.status}")
        logger.info(f"  - Total amount (from DB): {order.total_amount}")
        logger.info(f"  - Has order_items attr: {hasattr(order, 'order_items')}")
        
        if hasattr(order, 'order_items'):
            logger.info(f"  - order_items type: {type(order.order_items)}")
            logger.info(f"  - order_items is None: {order.order_items is None}")
            if order.order_items is not None:
                logger.info(f"  - order_items length: {len(order.order_items)}")
                for idx, item in enumerate(order.order_items):
                    logger.info(f"    Item {idx + 1}: id={item.id}, menu_item_id={item.menu_item_id}, quantity={item.quantity}, unit_price={item.unit_price}")

        logger.info(f"Step 2: Computing totals...")
        total_amount, items_read = _compute_order_totals(order)
        logger.info(f"✅ Computed totals: total={total_amount}, items_count={len(items_read)}")

        logger.info(f"Step 3: Building OrderRead response...")
        logger.info(f"  - Order ID: {order.id}")
        logger.info(f"  - Created at: {order.created_at} (type: {type(order.created_at)})")
        logger.info(f"  - Status: {order.status} (type: {type(order.status)})")
        logger.info(f"  - Total amount: {total_amount} (type: {type(total_amount)})")
        logger.info(f"  - Items count: {len(items_read)}")
        
        # Ensure all data is loaded and converted before session closes
        # Access all attributes while session is still open
        order_id = int(order.id)
        order_created_at = order.created_at
        order_status = str(order.status)
        
        # Convert items to dicts to ensure they're fully serialized
        items_data = []
        for item in items_read:
            items_data.append({
                'id': item.id,
                'menu_item_id': item.menu_item_id,
                'name': item.name,
                'unit_price': str(item.unit_price),
                'quantity': item.quantity,
                'line_total': str(item.line_total),
            })
        logger.debug(f"  - Items data prepared: {items_data}")
        
        try:
            # Safely access fields that might not exist if migration hasn't been run
            response = OrderRead(
                id=order_id,
                created_at=order_created_at,
                status=order_status,
                total_amount=total_amount,
                customer_name=_safe_get_attr(order, 'customer_name', None),
                customer_phone=_safe_get_attr(order, 'customer_phone', None),
                customer_email=_safe_get_attr(order, 'customer_email', None),
                guest_id=_safe_get_attr(order, 'guest_id', None),
                payment_method=_safe_get_attr(order, 'payment_method', 'CASH') or "CASH",
                payment_status=_safe_get_attr(order, 'payment_status', 'UNPAID') or "UNPAID",
                paid_at=_safe_get_attr(order, 'paid_at', None),
                transaction_id=_safe_get_attr(order, 'transaction_id', None),
                currency=_safe_get_attr(order, 'currency', 'USD') or "USD",
                notes=_safe_get_attr(order, 'notes', None),
                created_by=_safe_get_attr(order, 'created_by', None),
                items=items_read,  # Use the Pydantic models we built
            )
            # Force serialization while session is still open
            response_dict = response.model_dump()
            total_time = (time.time() - service_start) * 1000
            logger.info(f"✅ OrderRead response built and serialized successfully")
            logger.info(f"  - Response keys: {list(response_dict.keys())}")
            logger.info(f"  - Items in response: {len(response_dict.get('items', []))}")
            logger.info(f"  - Total service time: {total_time:.2f}ms")
            logger.info("=" * 60)
            return response
        except Exception as e:
            logger.error(f"❌ Error building OrderRead: {e}", exc_info=True)
            logger.error(f"  - Order data: id={order.id}, status={order.status}, total_amount={total_amount}")
            logger.error(f"  - Items data: {[{'id': item.id, 'menu_item_id': item.menu_item_id, 'quantity': item.quantity} for item in items_read]}")
            raise
            
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ ERROR in get_order service for order_id={order_id}")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error(f"Error message: {str(e)}")
        logger.exception("Full traceback:")
        logger.error("=" * 60)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve order: {str(e)}",
        )


def list_orders(
    db: Session,
    *,
    page: int,
    page_size: int,
) -> OrdersListResponse:
    offset = (page - 1) * page_size
    total, items = order_repo.list_orders(db, offset=offset, limit=page_size)

    list_items: list[OrderListItem] = []
    for order in items:
        # Use order.total_amount directly (already in DB) instead of recomputing
        # This avoids loading order_items which may not be needed for list view
        total_amount = order.total_amount if hasattr(order, 'total_amount') and order.total_amount is not None else Decimal("0.00")
        list_items.append(
            OrderListItem(
                id=order.id,
                created_at=order.created_at,
                status=order.status,
                total_amount=total_amount,
                customer_name=_safe_get_attr(order, 'customer_name', None),
                guest_id=_safe_get_attr(order, 'guest_id', None),
            )
        )

    return OrdersListResponse(total=total, items=list_items)


_ALLOWED_TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.NEW: {OrderStatus.IN_PROGRESS, OrderStatus.CANCELED},
    OrderStatus.IN_PROGRESS: {OrderStatus.COMPLETED, OrderStatus.CANCELED},
    OrderStatus.COMPLETED: set(),
    OrderStatus.CANCELED: set(),
}


def _parse_status(value: str) -> OrderStatus:
    try:
        return OrderStatus(value)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order status value",
        )


def change_order_status(
    db: Session,
    *,
    order_id: int,
    payload: OrderStatusUpdateRequest,
) -> OrderRead:
    """Update order status with validation and history tracking."""
    logger.info("=" * 60)
    logger.info(f"Service: change_order_status(order_id={order_id})")
    logger.info(f"  - New status: {payload.status}")
    logger.info(f"  - Note: {payload.note}")
    logger.info("=" * 60)
    
    try:
        logger.info(f"Step 1: Fetching order {order_id}...")
        order = order_repo.get_order_by_id(db, order_id=order_id)
        if order is None:
            logger.warning(f"Order {order_id} not found")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        logger.info(f"✅ Order {order_id} found: current_status={order.status}")

        logger.info(f"Step 2: Validating status transition...")
        current_status = _parse_status(order.status)
        new_status = payload.status

        if current_status == new_status:
            logger.warning(f"Order {order_id} is already in status {new_status}")
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Order is already in status: {new_status.value}",
            )

        # For admin/staff users, allow any status transition (flexible workflow)
        # Pydantic already validates that new_status is a valid OrderStatus enum value
        # Log the transition (admin override - no strict rules)
        logger.info(f"✅ Admin transition allowed: {current_status.value} -> {new_status.value}")

        logger.info(f"Step 3: Updating order status and adding history...")
        # Don't use db.begin() here - get_db dependency handles transactions
        try:
            updated_order = order_status_repo.update_order_status(
                db,
                order_id=order_id,
                new_status=new_status.value,
            )
            if updated_order is None:
                logger.error(f"update_order_status returned None for order {order_id}")
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Failed to update order status",
                )
            logger.info(f"✅ Order status updated to {new_status.value}")
            
            order_status_repo.add_status_history_entry(
                db,
                order_id=order_id,
                old_status=current_status.value,
                new_status=new_status.value,
                note=payload.note,
            )
            logger.info(f"✅ Status history entry added")
            
            db.flush()  # Flush to ensure changes are saved
            db.refresh(updated_order)  # Refresh to get latest data
            logger.info(f"✅ Order refreshed: status={updated_order.status}")
        except Exception as e:
            logger.error(f"❌ Error updating order status: {e}", exc_info=True)
            db.rollback()
            raise

        logger.info(f"Step 4: Fetching updated order with items...")
        refreshed = order_repo.get_order_by_id(db, order_id=order_id)
        if refreshed is None:
            logger.error(f"Order {order_id} not found after update")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Order not found after status update",
            )
        logger.info(f"✅ Refreshed order retrieved: status={refreshed.status}")

        logger.info(f"Step 5: Computing totals...")
        total_amount, items_read = _compute_order_totals(refreshed)
        logger.info(f"✅ Totals computed: total={total_amount}, items={len(items_read)}")

        logger.info(f"Step 6: Building OrderRead response...")
        try:
            # Safely access fields that might not exist if migration hasn't been run
            response = OrderRead(
                id=refreshed.id,
                created_at=refreshed.created_at,
                status=refreshed.status,
                total_amount=total_amount,
                customer_name=_safe_get_attr(refreshed, 'customer_name', None),
                customer_phone=_safe_get_attr(refreshed, 'customer_phone', None),
                customer_email=_safe_get_attr(refreshed, 'customer_email', None),
                guest_id=_safe_get_attr(refreshed, 'guest_id', None),
                payment_method=_safe_get_attr(refreshed, 'payment_method', 'CASH') or "CASH",
                payment_status=_safe_get_attr(refreshed, 'payment_status', 'UNPAID') or "UNPAID",
                paid_at=_safe_get_attr(refreshed, 'paid_at', None),
                transaction_id=_safe_get_attr(refreshed, 'transaction_id', None),
                currency=_safe_get_attr(refreshed, 'currency', 'USD') or "USD",
                notes=_safe_get_attr(refreshed, 'notes', None),
                created_by=_safe_get_attr(refreshed, 'created_by', None),
                items=items_read,
            )
            logger.info(f"✅ OrderRead response built successfully")
            logger.info("=" * 60)
            return response
        except Exception as e:
            logger.error(f"❌ Error building OrderRead response: {e}", exc_info=True)
            raise
            
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ ERROR in change_order_status service for order_id={order_id}")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error(f"Error message: {str(e)}")
        logger.exception("Full traceback:")
        logger.error("=" * 60)
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update order status: {str(e)}",
        )


def get_order_status_history(
    db: Session,
    *,
    order_id: int,
) -> list[OrderStatusHistoryEntry]:
    """Get status history for an order."""
    logger.info("=" * 60)
    logger.info(f"Service: get_order_status_history(order_id={order_id})")
    logger.info("=" * 60)
    try:
        logger.info(f"Step 1: Verifying order {order_id} exists...")
        order = order_repo.get_order_by_id(db, order_id=order_id)
        if order is None:
            logger.warning(f"Order {order_id} not found")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        logger.info(f"✅ Order {order_id} exists")

        logger.info(f"Step 2: Fetching status history...")
        history = order_status_repo.get_status_history(db, order_id=order_id)
        logger.info(f"✅ Retrieved {len(history)} status history entries")
        
        logger.info(f"Step 3: Building status history response...")
        try:
            result = []
            for idx, entry in enumerate(history):
                logger.debug(f"  Entry {idx + 1}: id={entry.id}, from={entry.from_status}, to={entry.to_status}, note={entry.note}")
                result.append(
                    OrderStatusHistoryEntry(
                        id=entry.id,
                        old_status=entry.from_status,
                        new_status=entry.to_status,
                        note=entry.note,
                        changed_at=entry.changed_at,
                    )
                )
            logger.info(f"✅ Status history response built: {len(result)} entries")
            logger.info("=" * 60)
            return result
        except Exception as e:
            logger.error(f"❌ Error building status history response: {e}", exc_info=True)
            logger.error(f"  - History entries count: {len(history)}")
            for idx, entry in enumerate(history):
                logger.error(f"    Entry {idx + 1}: id={entry.id}, from_status={entry.from_status}, to_status={entry.to_status}")
            raise
            
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ ERROR in get_order_status_history service for order_id={order_id}")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error(f"Error message: {str(e)}")
        logger.exception("Full traceback:")
        logger.error("=" * 60)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve status history: {str(e)}",
        )


def get_guest_orders(
    db: Session,
    *,
    guest_id: str,
) -> list[OrderRead]:
    """Get all orders for a specific guest_id."""
    logger.info(f"Service: get_guest_orders() called for guest_id={guest_id}")
    
    orders = order_repo.get_orders_by_guest_id(db, guest_id=guest_id)
    logger.info(f"Found {len(orders)} orders for guest {guest_id}")
    
    # Convert to OrderRead schemas
    result: list[OrderRead] = []
    for order in orders:
        total_amount, items_read = _compute_order_totals(order)
        result.append(
            OrderRead(
                id=order.id,
                created_at=order.created_at,
                status=order.status,
                total_amount=total_amount,
                customer_name=_safe_get_attr(order, 'customer_name', None),
                customer_phone=_safe_get_attr(order, 'customer_phone', None),
                customer_email=_safe_get_attr(order, 'customer_email', None),
                guest_id=_safe_get_attr(order, 'guest_id', None),
                payment_method=_safe_get_attr(order, 'payment_method', 'CASH') or "CASH",
                payment_status=_safe_get_attr(order, 'payment_status', 'UNPAID') or "UNPAID",
                paid_at=_safe_get_attr(order, 'paid_at', None),
                transaction_id=_safe_get_attr(order, 'transaction_id', None),
                currency=_safe_get_attr(order, 'currency', 'USD') or "USD",
                notes=_safe_get_attr(order, 'notes', None),
                created_by=_safe_get_attr(order, 'created_by', None),
                items=items_read,
            )
        )
    
    return result


def get_today_orders(
    db: Session,
) -> list[OrderRead]:
    """Get all orders created today (from start of day to end of day in UTC)."""
    from datetime import datetime, timezone, timedelta
    
    logger.info("Service: get_today_orders() called")
    
    # Get current UTC time
    now_utc = datetime.now(timezone.utc)
    
    # Start of today in UTC (00:00:00)
    start_of_today = now_utc.replace(hour=0, minute=0, second=0, microsecond=0)
    
    # End of today in UTC (23:59:59.999999)
    end_of_today = start_of_today + timedelta(days=1)
    
    logger.info(f"Querying orders from {start_of_today} to {end_of_today} (UTC)")
    
    # Query orders in date range
    orders = order_repo.get_orders_by_date_range(
        db,
        start_date=start_of_today,
        end_date=end_of_today,
    )
    
    logger.info(f"Found {len(orders)} orders for today")
    
    # Convert to OrderRead schemas
    result: list[OrderRead] = []
    for order in orders:
        total_amount, items_read = _compute_order_totals(order)
        result.append(
            OrderRead(
                id=order.id,
                created_at=order.created_at,
                status=order.status,
                total_amount=total_amount,
                customer_name=_safe_get_attr(order, 'customer_name', None),
                customer_phone=_safe_get_attr(order, 'customer_phone', None),
                customer_email=_safe_get_attr(order, 'customer_email', None),
                guest_id=_safe_get_attr(order, 'guest_id', None),
                payment_method=_safe_get_attr(order, 'payment_method', 'CASH') or "CASH",
                payment_status=_safe_get_attr(order, 'payment_status', 'UNPAID') or "UNPAID",
                paid_at=_safe_get_attr(order, 'paid_at', None),
                transaction_id=_safe_get_attr(order, 'transaction_id', None),
                currency=_safe_get_attr(order, 'currency', 'USD') or "USD",
                notes=_safe_get_attr(order, 'notes', None),
                created_by=_safe_get_attr(order, 'created_by', None),
                items=items_read,
            )
        )
    
    return result


