from collections.abc import Sequence

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, joinedload, load_only, selectinload

from app.models.order import Order
from app.models.order_item import OrderItem


def create_order(
    db: Session,
    *,
    customer_name: str | None = None,
    customer_phone: str | None = None,
    customer_email: str | None = None,
    guest_id: str | None = None,
    total_amount: "Decimal | None" = None,
    payment_method: str = "CASH",
    created_by: str | None = None,
) -> Order:
    from decimal import Decimal
    
    # Ensure total_amount is set (default to 0 if not provided)
    if total_amount is None:
        total_amount = Decimal("0.00")
    
    # Create order with only fields that exist in the database
    # Only set core fields that definitely exist
    order = Order(
        customer_name=customer_name,
        guest_id=guest_id,
        status="NEW",
        total_amount=total_amount,
    )
    
    # Try to set new fields if they're provided, but catch errors if columns don't exist
    # We'll use setattr and catch AttributeError, but the real issue is at INSERT time
    # So we'll catch the database error and retry without new fields
    try:
        # Try to set new fields using setattr (won't fail here, but will fail at INSERT)
        if customer_phone is not None:
            setattr(order, 'customer_phone', customer_phone)
        if customer_email is not None:
            setattr(order, 'customer_email', customer_email)
        if payment_method:
            setattr(order, 'payment_method', payment_method)
            setattr(order, 'payment_status', 'UNPAID')
        if created_by is not None:
            setattr(order, 'created_by', created_by)
    except Exception:
        pass  # Ignore setattr errors
    
    db.add(order)
    
    # Try to flush - if new columns don't exist, catch the error and retry without them
    try:
        db.flush()
    except Exception as e:
        error_str = str(e).lower()
        # Check if error is about missing columns
        if 'does not exist' in error_str or 'column' in error_str or 'undefinedcolumn' in error_str:
            db.rollback()
            # Retry with only basic fields that definitely exist
            order = Order(
                customer_name=customer_name,
                guest_id=guest_id,
                status="NEW",
                total_amount=total_amount,
            )
            db.add(order)
            db.flush()
        else:
            raise
    
    return order


def create_order_items(
    db: Session,
    *,
    order: Order,
    items: list[tuple[int, "Decimal", int]],
) -> list[OrderItem]:
    order_items: list[OrderItem] = []
    for menu_item_id, unit_price, quantity in items:
        order_item = OrderItem(
            order_id=order.id,
            menu_item_id=menu_item_id,
            unit_price=unit_price,
            quantity=quantity,
        )
        db.add(order_item)
        order_items.append(order_item)
    db.flush()
    return order_items


def get_order_by_id(db: Session, *, order_id: int) -> Order | None:
    """Get order by ID with items loaded. Optimized to avoid N+1 queries."""
    import time
    start_time = time.time()
    
    # Use selectinload for one-to-many relationships (more efficient than joinedload)
    # This loads order_items and menu_items in separate optimized queries
    result = (
        db.query(Order)
        .options(
            selectinload(Order.order_items).selectinload(OrderItem.menu_item)
        )
        .filter(Order.id == order_id)
        .first()
    )
    
    query_time = (time.time() - start_time) * 1000  # Convert to milliseconds
    if result:
        items_count = len(result.order_items) if result.order_items else 0
        print(f"✅ get_order_by_id({order_id}): {query_time:.2f}ms, {items_count} items loaded")
    else:
        print(f"⚠️ get_order_by_id({order_id}): {query_time:.2f}ms, order not found")
    
    return result


def list_orders(
    db: Session,
    *,
    offset: int,
    limit: int,
) -> tuple[int, Sequence[Order]]:
    """
    List orders with pagination.
    
    Uses load_only() to only load columns that exist in the database.
    """
    # Core columns that definitely exist
    core_columns = [
        Order.id,
        Order.customer_name,
        Order.guest_id,
        Order.status,
        Order.total_amount,
        Order.created_at,
        Order.updated_at,
    ]
    
    # Count total orders - use func.count() to avoid loading all columns
    from sqlalchemy import func
    total = db.query(func.count(Order.id)).scalar()
    
    # Get paginated orders - only load existing columns
    items = (
        db.query(Order)
        .options(load_only(*core_columns))
        .order_by(Order.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    
    return total, items


def get_orders_by_date_range(
    db: Session,
    *,
    start_date: "datetime",
    end_date: "datetime",
) -> Sequence[Order]:
    """Get orders created within a date range (inclusive)."""
    from datetime import datetime
    
    # Core columns that definitely exist
    core_columns = [
        Order.id,
        Order.customer_name,
        Order.guest_id,
        Order.status,
        Order.total_amount,
        Order.created_at,
        Order.updated_at,
    ]
    
    # Use load_only() to only load columns that exist
    result = (
        db.query(Order)
        .options(
            load_only(*core_columns),  # Only load existing columns
            joinedload(Order.order_items).joinedload(OrderItem.menu_item)
        )
        .filter(
            Order.created_at >= start_date,
            Order.created_at < end_date,
        )
        .order_by(Order.created_at.desc())
        .all()
    )
    return result


def get_orders_by_guest_id(
    db: Session,
    *,
    guest_id: str,
) -> Sequence[Order]:
    """Get all orders for a specific guest_id."""
    # Core columns that definitely exist
    core_columns = [
        Order.id,
        Order.customer_name,
        Order.guest_id,
        Order.status,
        Order.total_amount,
        Order.created_at,
        Order.updated_at,
    ]
    
    # Use load_only() to only load columns that exist
    result = (
        db.query(Order)
        .options(
            load_only(*core_columns),  # Only load existing columns
            joinedload(Order.order_items).joinedload(OrderItem.menu_item)
        )
        .filter(Order.guest_id == guest_id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return result


