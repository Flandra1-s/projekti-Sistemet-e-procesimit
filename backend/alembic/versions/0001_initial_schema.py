"""Initial database schema for coffee order management.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-01-06
"""

from alembic import op
import sqlalchemy as sa


revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # -----------------------
    # menu_items
    # -----------------------
    op.create_table(
        "menu_items",
        sa.Column("id", sa.Integer(), primary_key=True),  # removed index=True
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("price", sa.Numeric(10, 2), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.UniqueConstraint("name", name="uq_menu_items_name"),
    )

    # useful index (search by name)
    op.create_index("ix_menu_items_name", "menu_items", ["name"])

    # -----------------------
    # orders
    # -----------------------
    op.create_table(
        "orders",
        sa.Column("id", sa.Integer(), primary_key=True),  # removed index=True
        sa.Column("customer_name", sa.String(length=255), nullable=True),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )

    op.create_index("ix_orders_status", "orders", ["status"])

    # -----------------------
    # order_items
    # -----------------------
    op.create_table(
        "order_items",
        sa.Column("id", sa.Integer(), primary_key=True),  # removed index=True
        sa.Column("order_id", sa.Integer(), nullable=False),
        sa.Column("menu_item_id", sa.Integer(), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("unit_price", sa.Numeric(10, 2), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.ForeignKeyConstraint(
            ["order_id"],
            ["orders.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["menu_item_id"],
            ["menu_items.id"],
            ondelete="RESTRICT",
        ),
    )

    # indexes for FK lookups (useful)
    op.create_index("ix_order_items_order_id", "order_items", ["order_id"])
    op.create_index("ix_order_items_menu_item_id", "order_items", ["menu_item_id"])

    # -----------------------
    # order_status_history
    # -----------------------
    op.create_table(
        "order_status_history",
        sa.Column("id", sa.Integer(), primary_key=True),  # removed index=True
        sa.Column("order_id", sa.Integer(), nullable=False),
        sa.Column("from_status", sa.String(length=32), nullable=True),
        sa.Column("to_status", sa.String(length=32), nullable=False),
        sa.Column(
            "changed_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.ForeignKeyConstraint(
            ["order_id"],
            ["orders.id"],
            ondelete="CASCADE",
        ),
    )

    op.create_index("ix_order_status_history_order_id", "order_status_history", ["order_id"])


def downgrade() -> None:
    # order_status_history
    op.drop_index("ix_order_status_history_order_id", table_name="order_status_history")
    op.drop_table("order_status_history")

    # order_items
    op.drop_index("ix_order_items_menu_item_id", table_name="order_items")
    op.drop_index("ix_order_items_order_id", table_name="order_items")
    op.drop_table("order_items")

    # orders
    op.drop_index("ix_orders_status", table_name="orders")
    op.drop_table("orders")

    # menu_items
    op.drop_index("ix_menu_items_name", table_name="menu_items")
    op.drop_table("menu_items")
