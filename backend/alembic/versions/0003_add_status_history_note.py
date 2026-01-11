"""Add note column to order_status_history.

Revision ID: 0003_add_status_history_note
Revises: 0002_add_menu_item_category
Create Date: 2026-01-06
"""

from alembic import op
import sqlalchemy as sa


revision = "0003_add_status_history_note"
down_revision = "0002_add_menu_item_category"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "order_status_history",
        sa.Column("note", sa.Text(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("order_status_history", "note")


