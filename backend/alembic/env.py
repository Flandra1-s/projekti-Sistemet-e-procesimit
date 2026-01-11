from __future__ import annotations

import os
import sys
from pathlib import Path
from logging.config import fileConfig
from urllib.parse import urlparse, urlunparse

from alembic import context
from sqlalchemy import engine_from_config, pool

# Add backend directory to Python path so we can import app module
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

# Optional: load .env if present
try:
    from dotenv import load_dotenv  # type: ignore
    load_dotenv()
except Exception:
    # If python-dotenv isn't installed, it's fine (we'll rely on OS env)
    pass

from app.core.config import get_settings
from app.db.base import Base
from app import models  # noqa: F401  (ensure models are imported for metadata)

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def _normalize_db_url(url: str) -> str:
    """
    Normalize DB URL to avoid Windows/IPv6 localhost issues.
    - Replace localhost with 127.0.0.1 so it doesn't resolve to ::1.
    """
    if not url:
        return url

    # quick replace for the common case
    if "localhost" in url:
        url = url.replace("localhost", "127.0.0.1")

    # Also handle cases where parsed hostname is 'localhost'
    try:
        parsed = urlparse(url)
        if parsed.hostname == "localhost":
            netloc = parsed.netloc.replace("localhost", "127.0.0.1")
            url = urlunparse(parsed._replace(netloc=netloc))
    except Exception:
        # If parsing fails, keep the original string
        pass

    return url


def _get_sqlalchemy_url() -> str:
    """
    Priority:
    1) DATABASE_URL from environment (PowerShell / .env)
    2) settings.SQLALCHEMY_DATABASE_URI from app config
    """
    env_url = os.getenv("DATABASE_URL", "").strip()
    if env_url:
        return _normalize_db_url(env_url)

    settings = get_settings()
    return _normalize_db_url(settings.SQLALCHEMY_DATABASE_URI)


# IMPORTANT: Set alembic sqlalchemy.url dynamically
config.set_main_option("sqlalchemy.url", _get_sqlalchemy_url())


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
