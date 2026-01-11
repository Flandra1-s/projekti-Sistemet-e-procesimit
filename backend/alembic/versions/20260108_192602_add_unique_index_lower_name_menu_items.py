"""Add unique index on lower(name) for menu_items.

Revision ID: 20260108_192602
Revises: 60147a97e1ba
Create Date: 2026-01-08 19:26:02
"""
from alembic import op
import sqlalchemy as sa


revision = '20260108_192602'
down_revision = '60147a97e1ba'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create unique index on lower(name) for case-insensitive uniqueness
    # This ensures "Americano" and "americano" are treated as duplicates
    op.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS uq_menu_items_name_lower 
        ON menu_items (LOWER(name))
    """)


def downgrade() -> None:
    op.drop_index('uq_menu_items_name_lower', table_name='menu_items')

