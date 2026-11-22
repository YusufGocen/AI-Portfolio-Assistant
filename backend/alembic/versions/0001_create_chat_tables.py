"""create_chat_tables

Revision ID: 0001
Revises:
Create Date: 2026-11-22 21:54:19.911770

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0001'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('conversations',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_table('messages',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('conversation_id', sa.Uuid(), nullable=False),
        sa.Column('position', sa.Integer(), nullable=False),
        sa.Column('role', sa.Text(), nullable=False),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.CheckConstraint("content ~ '[^[:space:]]'", name='ck_messages_content'),
        sa.CheckConstraint("role IN ('user', 'assistant')", name='ck_messages_role'),
        sa.CheckConstraint('position >= 0', name='ck_messages_position'),
        sa.ForeignKeyConstraint(['conversation_id'], ['conversations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_messages_conversation_position', 'messages', ['conversation_id', 'position'], unique=True)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index('ix_messages_conversation_position', table_name='messages')
    op.drop_table('messages')
    op.drop_table('conversations')
