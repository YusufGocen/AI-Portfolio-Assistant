"""Shared fixed-window request counters."""
from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("""CREATE TABLE rate_limit_windows (
        key text PRIMARY KEY,
        expires_at timestamptz NOT NULL,
        count integer NOT NULL CHECK (count >= 0)
    )""")


def downgrade():
    op.drop_table("rate_limit_windows")
