"""Store a single optional vote per assistant message."""
from alembic import op
import sqlalchemy as sa

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("messages", sa.Column("helpful", sa.Boolean(), nullable=True))
    op.create_check_constraint("ck_messages_feedback", "messages", "helpful IS NULL OR role = 'assistant'")


def downgrade() -> None:
    op.drop_constraint("ck_messages_feedback", "messages", type_="check")
    op.drop_column("messages", "helpful")
