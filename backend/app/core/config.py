import os
from functools import lru_cache

from pydantic import AnyHttpUrl
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Coffee Order Management System"
    API_V1_STR: str = "/api/v1"

    BACKEND_CORS_ORIGINS: list[AnyHttpUrl] = [
        "http://localhost:5173",
    ]

    # DATABASE_URL from env takes precedence over SQLALCHEMY_DATABASE_URI
    DATABASE_URL: str | None = None
    
    SQLALCHEMY_DATABASE_URI: str = (
        "postgresql+psycopg2://coffee_user:CoffeePass123!@127.0.0.1:5432/coffee_db"
    )

    # JWT Settings
    SECRET_KEY: str = "your-secret-key-change-in-production"  # Change in production!
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",  # Ignore extra fields from environment
    )

    def get_database_url(self) -> str:
        """Get database URL, preferring DATABASE_URL from env over SQLALCHEMY_DATABASE_URI."""
        return self.DATABASE_URL or self.SQLALCHEMY_DATABASE_URI


@lru_cache()
def get_settings() -> Settings:
    return Settings()

