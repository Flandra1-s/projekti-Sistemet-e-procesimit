"""Seed script to create admin and staff users."""
import sys
from pathlib import Path

# Add backend to path
backend_path = Path(__file__).parent.parent
sys.path.insert(0, str(backend_path))

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.db.session import SessionLocal
from app.models.user_role import UserRole
from app.repositories import user as user_repo


def create_users():
    """Create default admin and staff users."""
    db: Session = SessionLocal()
    try:
        # Create admin user
        admin = user_repo.get_user_by_username(db, username="admin")
        if admin:
            print("Admin user already exists!")
        else:
            password_hash = get_password_hash("admin123")
            admin = user_repo.create_user(
                db,
                username="admin",
                password_hash=password_hash,
                role=UserRole.ADMIN,
            )
            db.flush()
            print("Admin user created successfully!")
            print("   Username: admin")
            print("   Password: admin123")
            print("   Role: ADMIN")

        # Create staff user
        staff = user_repo.get_user_by_username(db, username="staff")
        if staff:
            print("Staff user already exists!")
        else:
            password_hash = get_password_hash("staff123")
            staff = user_repo.create_user(
                db,
                username="staff",
                password_hash=password_hash,
                role=UserRole.STAFF,
            )
            db.flush()
            print("Staff user created successfully!")
            print("   Username: staff")
            print("   Password: staff123")
            print("   Role: STAFF")

        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Error creating users: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    create_users()

