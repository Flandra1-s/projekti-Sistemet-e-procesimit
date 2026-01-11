import logging
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import inspect
from sqlalchemy.orm import Session

from app.models.menu_item import MenuItem
from app.repositories import menu_item as menu_item_repo
from app.schemas.menu_item import (
    MenuItemCreate,
    MenuItemList,
    MenuItemRead,
    MenuItemUpdate,
)

logger = logging.getLogger(__name__)


def _safe_get_image_url(item: MenuItem) -> str | None:
    """
    Safely get image_url from MenuItem model.
    Returns None if column doesn't exist or is None.
    """
    try:
        # Check if column exists in the model
        mapper = inspect(type(item))
        if 'image_url' in mapper.columns:
            return getattr(item, 'image_url', None)
        return None
    except Exception:
        # If anything fails, return None
        return None


def _get_menu_item_or_404(db: Session, *, item_id: int) -> MenuItem:
    item = menu_item_repo.get_menu_item_by_id(db, item_id=item_id)
    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )
    return item


def create_menu_item(db: Session, *, data: MenuItemCreate) -> MenuItemRead:
    """Create a new menu item with validation and error handling."""
    logger.info(f"Service: create_menu_item(name={data.name}, category={data.category}, price={data.price})")
    
    try:
        # Ensure price is Decimal (should already be from Pydantic validation)
        from decimal import Decimal
        if not isinstance(data.price, Decimal):
            price = Decimal(str(data.price))
        else:
            price = data.price
        
        # Normalize name for duplicate check (trim and lowercase)
        original_name = data.name.strip()
        normalized_name = original_name.lower()
        
        # Check for duplicate name (case-insensitive)
        existing = menu_item_repo.get_menu_item_by_name(db, name=normalized_name)
        if existing:
            logger.warning(f"Menu item with name '{original_name}' already exists (id={existing.id}, existing name: '{existing.name}')")
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={
                    "code": "MENU_ITEM_EXISTS",
                    "message": f"Menu item '{original_name}' already exists."
                },
            )
        
        item = menu_item_repo.create_menu_item(
            db,
            name=original_name,  # Store original (trimmed) name, not lowercase
            category=data.category.strip() if data.category else data.category,
            description=data.description.strip() if data.description else None,
            price=price,
            is_available=data.is_available,
        )
        
        # Safely get image_url
        image_url = _safe_get_image_url(item)
        item_dict = {
            "id": item.id,
            "name": item.name,
            "category": item.category,
            "description": item.description,
            "price": item.price,
            "is_available": item.is_active,
            "image_url": image_url,
            "created_at": item.created_at,
            "updated_at": item.updated_at,
        }
        logger.info(f"✅ Menu item created: id={item.id}")
        return MenuItemRead.model_validate(item_dict)
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        # Handle database unique constraint violations (IntegrityError)
        from sqlalchemy.exc import IntegrityError
        error_str = str(e).lower()
        if isinstance(e, IntegrityError) or "unique constraint" in error_str or "duplicate key" in error_str or "already exists" in error_str:
            original_name = data.name.strip()
            logger.warning(f"Database unique constraint violation for name '{original_name}'")
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={
                    "code": "MENU_ITEM_EXISTS",
                    "message": f"Menu item '{original_name}' already exists."
                },
            )
        logger.error(f"❌ Error in create_menu_item service: {e}", exc_info=True)
        raise


def get_menu_item(db: Session, *, item_id: int) -> MenuItemRead:
    item = _get_menu_item_or_404(db, item_id=item_id)
    # Safely get image_url
    image_url = _safe_get_image_url(item)
    item_dict = {
        "id": item.id,
        "name": item.name,
        "category": item.category,
        "description": item.description,
        "price": item.price,
        "is_available": item.is_active,
        "image_url": image_url,
        "created_at": item.created_at,
        "updated_at": item.updated_at,
    }
    return MenuItemRead.model_validate(item_dict)


def list_menu_items(
    db: Session,
    *,
    category: str | None,
    is_available: bool | None,
    page: int,
    page_size: int,
) -> MenuItemList:
    try:
        offset = (page - 1) * page_size
        total, items = menu_item_repo.list_menu_items(
            db,
            category=category,
            is_available=is_available,
            offset=offset,
            limit=page_size,
        )
        # Convert SQLAlchemy models to Pydantic schemas
        items_list = []
        for item in items:
            try:
                # Safely get image_url if it exists
                image_url = _safe_get_image_url(item)
                
                # Create dict with all fields, ensuring image_url is included
                item_dict = {
                    "id": item.id,
                    "name": item.name,
                    "category": item.category,
                    "description": item.description,
                    "price": item.price,
                    "is_available": item.is_active,
                    "image_url": image_url,
                    "created_at": item.created_at,
                    "updated_at": item.updated_at,
                }
                
                items_list.append(MenuItemRead.model_validate(item_dict))
            except Exception as e:
                # Log individual item error but continue
                logger.error(f"Error serializing menu item {item.id}: {str(e)}", exc_info=True)
                # Skip this item
                continue
        
        return MenuItemList(
            items=items_list,
            total=total,
        )
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Log error and re-raise as HTTPException
        logger.error(f"Error fetching menu items: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching menu items: {str(e)}",
        )


def update_menu_item(
    db: Session,
    *,
    item_id: int,
    data: MenuItemUpdate,
) -> MenuItemRead:
    item = _get_menu_item_or_404(db, item_id=item_id)
    update_data: dict[str, Any] = data.model_dump(exclude_unset=True)

    updated = menu_item_repo.update_menu_item(
        db,
        item=item,
        name=update_data.get("name"),
        category=update_data.get("category"),
        description=update_data.get("description"),
        price=update_data.get("price"),
        is_available=update_data.get("is_available"),
    )
    # Safely get image_url
    image_url = _safe_get_image_url(updated)
    item_dict = {
        "id": updated.id,
        "name": updated.name,
        "category": updated.category,
        "description": updated.description,
        "price": updated.price,
        "is_available": updated.is_active,
        "image_url": image_url,
        "created_at": updated.created_at,
        "updated_at": updated.updated_at,
    }
    return MenuItemRead.model_validate(item_dict)


def delete_menu_item(db: Session, *, item_id: int) -> None:
    """
    Soft delete a menu item by setting is_active=False.
    This prevents foreign key constraint violations.
    """
    item = _get_menu_item_or_404(db, item_id=item_id)
    
    # Check if item is already inactive
    if not item.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Menu item is already deleted (inactive)"
        )
    
    menu_item_repo.delete_menu_item(db, item=item)


