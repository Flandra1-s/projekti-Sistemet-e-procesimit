"""Add users table for authentication.

Revision ID: 0006_add_users_table
Revises: 0005_add_order_total_amount
Create Date: 2026-01-07
"""

from alembic import op
import sqlalchemy as sa


revision = "0006_add_users_table"
down_revision = "0005_add_order_total_amount"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("username", sa.String(length=50), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False, server_default="CLIENT"),
    )
    op.create_index("ix_users_username", "users", ["username"])


def downgrade() -> None:
    op.drop_index("ix_users_username", table_name="users")
    op.drop_table("users")

