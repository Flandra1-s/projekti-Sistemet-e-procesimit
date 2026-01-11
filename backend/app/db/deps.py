from collections.abc import Generator

from sqlalchemy.orm import Session

from app.db.session import SessionLocal


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
        db.commit()  # Commit transaction on success
    except Exception:
        db.rollback()  # Rollback on error
        raise
    finally:
        db.close()


