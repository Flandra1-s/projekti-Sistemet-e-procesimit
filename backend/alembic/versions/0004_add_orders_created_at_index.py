"""Add index on orders.created_at for reporting queries.

Revision ID: 0004_add_orders_created_at_index
Revises: 0003_add_status_history_note
Create Date: 2026-01-06
"""

from alembic import op


revision = "0004_add_orders_created_at_index"
down_revision = "0003_add_status_history_note"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_index("ix_orders_created_at", "orders", ["created_at"])


def downgrade() -> None:
    op.drop_index("ix_orders_created_at", table_name="orders")


