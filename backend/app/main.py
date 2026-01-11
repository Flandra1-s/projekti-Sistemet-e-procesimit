import logging
from logging import Logger

from dotenv import load_dotenv

# Load .env file BEFORE any other imports
load_dotenv()

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.api.api_v1 import api_router
from app.core.config import get_settings


settings = get_settings()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger: Logger = logging.getLogger("coffee_order_management")

app = FastAPI(title=settings.PROJECT_NAME)

# CORS configuration - MUST be added BEFORE routers
# Allow all localhost origins for development
cors_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
# Add origins from settings if any
if settings.BACKEND_CORS_ORIGINS:
    cors_origins.extend([str(origin) for origin in settings.BACKEND_CORS_ORIGINS])

# Remove duplicates while preserving order
cors_origins = list(dict.fromkeys(cors_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers (including Authorization, Content-Type)
    expose_headers=["*"],  # Expose all headers to frontend
)

logger.info(f"CORS configured for origins: {cors_origins}")


def _error_response(
    *, status_code: int, message: str, details: dict | list | None = None
) -> JSONResponse:
    payload: dict = {
        "error": {
            "message": message,
        }
    }
    if details is not None:
        payload["error"]["details"] = details
    return JSONResponse(status_code=status_code, content=payload)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    logger.error("=" * 60)
    logger.error("❌ VALIDATION ERROR - Request validation failed")
    logger.error(f"Request path: {request.url.path}")
    logger.error(f"Request method: {request.method}")
    logger.error(f"Validation errors:")
    for error in exc.errors():
        logger.error(f"  - {error}")
    logger.error("=" * 60)
    return _error_response(
        status_code=422,
        message="Validation error",
        details=exc.errors(),
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    logger.info("HTTP error: %s", exc.detail)
    return _error_response(
        status_code=exc.status_code,
        message=str(exc.detail),
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(
    request: Request, exc: Exception
) -> JSONResponse:
    logger.error("Unhandled error: %s", exc, exc_info=True)
    # Include error details in development
    error_detail = str(exc) if logger.level <= logging.DEBUG else "Internal server error"
    return _error_response(
        status_code=500,
        message=error_detail,
    )


# Mount static files for uploaded images
# This allows serving files from backend/static/ at /static/ URL
import os
static_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")
    logger.info(f"Static files mounted at /static from {static_dir}")
else:
    logger.warning(f"Static directory not found: {static_dir}")

# Include routers AFTER CORS middleware and exception handlers
app.include_router(api_router, prefix=settings.API_V1_STR)


# Startup event: Create admin user if it doesn't exist
@app.on_event("startup")
def startup_event():
    """Create default admin user on startup if it doesn't exist."""
    from app.core.security import get_password_hash
    from app.db.session import SessionLocal
    from app.models.user_role import UserRole
    from app.repositories import user as user_repo
    
    db = SessionLocal()
    try:
        # Check if admin user exists
        admin = user_repo.get_user_by_username(db, username="admin")
        if admin:
            logger.info("✅ Admin user already exists")
        else:
            # Create admin user
            password_hash = get_password_hash("admin123")
            admin = user_repo.create_user(
                db,
                username="admin",
                password_hash=password_hash,
                role=UserRole.ADMIN,
            )
            db.commit()
            logger.info("✅ Admin user created successfully!")
            logger.info("   Username: admin")
            logger.info("   Password: admin123")
            logger.info("   Role: ADMIN")
    except Exception as e:
        db.rollback()
        logger.error(f"❌ Error creating admin user: {e}", exc_info=True)
    finally:
        db.close()

