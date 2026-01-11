"""Generic Alembic revision script."""

revision = '60147a97e1ba'
down_revision = '10cf0f8fb4a7'
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa


def upgrade() -> None:
    op.add_column(
        "menu_items",
        sa.Column("image_url", sa.String(length=255), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("menu_items", "image_url")


