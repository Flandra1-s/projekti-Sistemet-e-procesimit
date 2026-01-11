"""Add category column to menu_items.

Revision ID: 0002_add_menu_item_category
Revises: 0001_initial_schema
Create Date: 2026-01-06
"""

from alembic import op
import sqlalchemy as sa


revision = "0002_add_menu_item_category"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "menu_items",
        sa.Column("category", sa.String(length=100), nullable=False, server_default="general"),
    )
    op.create_index("ix_menu_items_category", "menu_items", ["category"])
    op.alter_column("menu_items", "category", server_default=None)


def downgrade() -> None:
    op.drop_index("ix_menu_items_category", table_name="menu_items")
    op.drop_column("menu_items", "category")


