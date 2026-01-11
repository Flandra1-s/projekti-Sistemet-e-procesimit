"""Add total_amount column to orders.

Revision ID: 0005_add_order_total_amount
Revises: 0004_add_orders_created_at_index
Create Date: 2026-01-06
"""

from alembic import op
import sqlalchemy as sa


revision = "0005_add_order_total_amount"
down_revision = "0004_add_orders_created_at_index"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "orders",
        sa.Column("total_amount", sa.Numeric(10, 2), nullable=False, server_default="0"),
    )
    op.alter_column("orders", "total_amount", server_default=None)


def downgrade() -> None:
    op.drop_column("orders", "total_amount")


