from collections.abc import Sequence

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, load_only

from app.models.menu_item import MenuItem


def _apply_filters(
    stmt: Select,
    *,
    category: str | None,
    is_available: bool | None,
) -> Select:
    if category is not None:
        stmt = stmt.where(MenuItem.category == category)
    if is_available is not None:
        stmt = stmt.where(MenuItem.is_active == is_available)
    return stmt


def create_menu_item(
    db: Session,
    *,
    name: str,
    category: str,
    description: str | None,
    price,
    is_available: bool,
) -> MenuItem:
    item = MenuItem(
        name=name,
        category=category,
        description=description,
        price=price,
        is_active=is_available,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def get_menu_item_by_id(db: Session, *, item_id: int) -> MenuItem | None:
    stmt = select(MenuItem).where(MenuItem.id == item_id)
    return db.execute(stmt).scalar_one_or_none()


def get_menu_item_by_name(db: Session, *, name: str) -> MenuItem | None:
    """Get menu item by name (case-insensitive)."""
    stmt = select(MenuItem).where(func.lower(MenuItem.name) == func.lower(name))
    return db.execute(stmt).scalar_one_or_none()


def list_menu_items(
    db: Session,
    *,
    category: str | None,
    is_available: bool | None,
    offset: int,
    limit: int,
    include_inactive: bool = False,
) -> tuple[int, Sequence[MenuItem]]:
    """
    List menu items with optional filters.
    
    By default, only active items (is_active=True) are returned.
    Set include_inactive=True to include soft-deleted items.
    """
    # Use func.count() to avoid loading all columns for count
    base_count_stmt = select(func.count(MenuItem.id))
    
    # By default, only show active items (soft-deleted items are excluded)
    if not include_inactive:
        base_count_stmt = base_count_stmt.where(MenuItem.is_active == True)
    
    if category is not None:
        base_count_stmt = base_count_stmt.where(MenuItem.category == category)
    if is_available is not None:
        base_count_stmt = base_count_stmt.where(MenuItem.is_active == is_available)
    total = db.execute(base_count_stmt).scalar_one()

    # Build query for items - select all columns (image_url should exist after migration)
    base_stmt = select(MenuItem)
    
    # By default, only show active items
    if not include_inactive:
        base_stmt = base_stmt.where(MenuItem.is_active == True)
    
    base_stmt = _apply_filters(base_stmt, category=category, is_available=is_available)

    items_stmt = base_stmt.order_by(MenuItem.created_at.desc()).offset(offset).limit(
        limit
    )
    items = db.execute(items_stmt).scalars().all()

    return total, items


def update_menu_item(
    db: Session,
    *,
    item: MenuItem,
    name: str | None = None,
    category: str | None = None,
    description: str | None = None,
    price=None,
    is_available: bool | None = None,
) -> MenuItem:
    if name is not None:
        item.name = name
    if category is not None:
        item.category = category
    if description is not None:
        item.description = description
    if price is not None:
        item.price = price
    if is_available is not None:
        item.is_active = is_available

    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def delete_menu_item(db: Session, *, item: MenuItem) -> None:
    """
    Soft delete menu item by setting is_active=False.
    This prevents foreign key constraint violations when orders reference the item.
    """
    item.is_active = False
    db.add(item)
    db.commit()
    db.refresh(item)


