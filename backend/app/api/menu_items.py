import logging
import os
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.db.deps_auth import require_admin
from app.schemas.menu_item import (
    MenuItemCreate,
    MenuItemList,
    MenuItemRead,
    MenuItemUpdate,
)
from app.schemas.user import UserOut
from app.services import menu_item as menu_item_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/menu-items", tags=["menu-items"])


@router.get(
    "",
    response_model=MenuItemList,
)
def list_menu_items(
    category: str | None = Query(default=None),
    is_available: bool | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
) -> MenuItemList:
    return menu_item_service.list_menu_items(
    db,
        category=category,
        is_available=is_available,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/{item_id}",
    response_model=MenuItemRead,
)
def get_menu_item(
    item_id: int,
    db: Session = Depends(get_db),
) -> MenuItemRead:
    return menu_item_service.get_menu_item(db, item_id=item_id)


@router.post(
    "",
    response_model=MenuItemRead,
    status_code=status.HTTP_201_CREATED,
)
def create_menu_item(
    data: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_admin),
) -> MenuItemRead:
    """Create a new menu item. Admin only."""
    logger.info("=" * 60)
    logger.info("POST /api/v1/menu-items - Creating menu item")
    logger.info(f"Payload: name={data.name}, category={data.category}, price={data.price}, is_available={data.is_available}")
    logger.info("=" * 60)
    try:
        result = menu_item_service.create_menu_item(db, data=data)
        logger.info(f"✅ Menu item created successfully: id={result.id}")
        logger.info("=" * 60)
        return result
    except HTTPException:
        raise  # Re-raise HTTP exceptions (400, 404, 409, etc.)
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ Error creating menu item")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error(f"Error message: {str(e)}")
        logger.exception("Full traceback:")
        logger.error("=" * 60)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create menu item: {str(e)}",
        )


@router.put(
    "/{item_id}",
    response_model=MenuItemRead,
)
def update_menu_item(
    item_id: int,
    data: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_admin),
) -> MenuItemRead:
    """Update a menu item. Admin only."""
    return menu_item_service.update_menu_item(db, item_id=item_id, data=data)


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_menu_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_admin),
) -> None:
    """Delete a menu item. Admin only."""
    menu_item_service.delete_menu_item(db, item_id=item_id)


@router.post(
    "/{item_id}/image",
    response_model=MenuItemRead,
    status_code=status.HTTP_200_OK,
)
async def upload_menu_item_image(
    item_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_admin),
) -> MenuItemRead:
    """
    Upload an image for a menu item. Admin only.
    
    - Validates file type (jpg, jpeg, png, webp)
    - Validates file size (max 5MB)
    - Saves file with safe filename: {item_id}_{uuid}.{ext}
    - Updates menu item image_url in database
    """
    # Validate file type
    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}
    file_ext = Path(file.filename or "").suffix.lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Validate file size (5MB max)
    MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
    file_content = await file.read()
    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds 5MB limit"
        )
    
    # Get menu item model (will raise 404 if not found)
    from app.repositories.menu_item import get_menu_item_by_id
    menu_item = get_menu_item_by_id(db, item_id=item_id)
    if not menu_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )
    
    # Generate safe filename: {item_id}_{uuid}.{ext}
    safe_filename = f"{item_id}_{uuid4().hex}{file_ext}"
    
    # Get static directory path
    # Assuming backend/static/menu/ structure
    backend_dir = Path(__file__).parent.parent.parent
    static_menu_dir = backend_dir / "static" / "menu"
    static_menu_dir.mkdir(parents=True, exist_ok=True)
    
    # Save file
    file_path = static_menu_dir / safe_filename
    
    # Delete old image if exists
    if menu_item.image_url:
        old_image_path = backend_dir / menu_item.image_url.lstrip("/")
        if old_image_path.exists() and old_image_path.is_file():
            try:
                old_image_path.unlink()
                logger.info(f"Deleted old image: {old_image_path}")
            except Exception as e:
                logger.warning(f"Failed to delete old image {old_image_path}: {e}")
    
    try:
        with open(file_path, "wb") as f:
            f.write(file_content)
        logger.info(f"Saved image: {file_path}")
    except Exception as e:
        logger.error(f"Failed to save image: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save image file"
        )
    
    # Update menu item with image URL
    image_url = f"/static/menu/{safe_filename}"
    menu_item.image_url = image_url
    db.commit()
    db.refresh(menu_item)
    
    return MenuItemRead.model_validate(menu_item)


