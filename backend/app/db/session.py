import logging
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()

# Get database URL: prefer DATABASE_URL from env, then settings.get_database_url()
database_url = os.getenv("DATABASE_URL") or settings.get_database_url()

# Ensure we use 127.0.0.1 instead of localhost
if "localhost" in database_url:
    database_url = database_url.replace("localhost", "127.0.0.1")

engine = create_engine(database_url, future=True, echo=False)

# Safe debug logging (NO password)
logger.info(
    "Database connection initialized: host=%s, database=%s, user=%s",
    engine.url.host,
    engine.url.database,
    engine.url.username,
)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    class_=Session,
)


