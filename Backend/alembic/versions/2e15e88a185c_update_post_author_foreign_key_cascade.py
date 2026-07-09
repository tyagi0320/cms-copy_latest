"""update_post_author_foreign_key_cascade

Revision ID: 2e15e88a185c
Revises: e556e249f388
Create Date: 2026-07-04 16:57:30.976879

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2e15e88a185c'
down_revision: Union[str, Sequence[str], None] = 'e556e249f388'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
