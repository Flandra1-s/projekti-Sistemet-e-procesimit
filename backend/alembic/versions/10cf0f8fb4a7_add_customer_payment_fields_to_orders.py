"""Add customer and payment fields to orders table

Revision ID: 10cf0f8fb4a7
Revises: d38ecd5f5818
Create Date: 2026-01-08
"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '10cf0f8fb4a7'
down_revision = 'd38ecd5f5818'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add customer information fields
    op.add_column('orders', sa.Column('customer_phone', sa.String(length=50), nullable=True))
    op.add_column('orders', sa.Column('customer_email', sa.String(length=255), nullable=True))
    
    # Add payment fields
    op.add_column('orders', sa.Column('payment_method', sa.String(length=10), nullable=False, server_default='CASH'))
    op.add_column('orders', sa.Column('payment_status', sa.String(length=10), nullable=False, server_default='UNPAID'))
    op.add_column('orders', sa.Column('paid_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('orders', sa.Column('transaction_id', sa.String(length=255), nullable=True))
    op.add_column('orders', sa.Column('currency', sa.String(length=3), nullable=False, server_default='USD'))
    
    # Add additional fields
    op.add_column('orders', sa.Column('notes', sa.Text(), nullable=True))
    op.add_column('orders', sa.Column('created_by', sa.String(length=20), nullable=True))
    
    # Create indexes for payment fields
    op.create_index(op.f('ix_orders_payment_method'), 'orders', ['payment_method'], unique=False)
    op.create_index(op.f('ix_orders_payment_status'), 'orders', ['payment_status'], unique=False)


def downgrade() -> None:
    # Remove indexes
    op.drop_index(op.f('ix_orders_payment_status'), table_name='orders')
    op.drop_index(op.f('ix_orders_payment_method'), table_name='orders')
    
    # Remove columns
    op.drop_column('orders', 'created_by')
    op.drop_column('orders', 'notes')
    op.drop_column('orders', 'currency')
    op.drop_column('orders', 'transaction_id')
    op.drop_column('orders', 'paid_at')
    op.drop_column('orders', 'payment_status')
    op.drop_column('orders', 'payment_method')
    op.drop_column('orders', 'customer_email')
    op.drop_column('orders', 'customer_phone')


