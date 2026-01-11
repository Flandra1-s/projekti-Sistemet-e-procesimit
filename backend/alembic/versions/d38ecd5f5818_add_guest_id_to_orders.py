"""Add guest_id to orders table

Revision ID: d38ecd5f5818
Revises: 0006_add_users_table
Create Date: 2026-01-08
"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'd38ecd5f5818'
down_revision = '0006_add_users_table'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add guest_id column to orders table
    op.add_column('orders', sa.Column('guest_id', sa.String(length=36), nullable=True))
    # Create index on guest_id for faster queries
    op.create_index(op.f('ix_orders_guest_id'), 'orders', ['guest_id'], unique=False)


def downgrade() -> None:
    # Remove index
    op.drop_index(op.f('ix_orders_guest_id'), table_name='orders')
    # Remove column
    op.drop_column('orders', 'guest_id')


