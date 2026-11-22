"""Store source-linked knowledge embeddings."""

from alembic import op
from pgvector.sqlalchemy import VECTOR
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "knowledge_records",
        sa.Column("source", sa.Text(), primary_key=True),
        sa.Column("position", sa.Integer(), primary_key=True),
        sa.Column("heading", sa.Text(), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("embedding_model", sa.Text(), nullable=False),
        sa.Column("embedding", VECTOR(), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("knowledge_records")
