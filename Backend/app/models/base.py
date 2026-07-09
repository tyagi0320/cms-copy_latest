import uuid
from sqlalchemy import Column, ForeignKey, Table
from sqlalchemy.dialects.postgresql import UUID

from app.db.database import Base 

# Many-to-Many: Post <-> Category
post_categories = Table(
    "post_categories",
    Base.metadata,
    # Added primary_key=True to enforce a unique composite constraint index
    Column("post_id", UUID(as_uuid=True), ForeignKey("posts.id", ondelete="CASCADE"), primary_key=True),
    Column("category_id", UUID(as_uuid=True), ForeignKey("categories.id", ondelete="CASCADE"), primary_key=True),
)

# Many-to-Many: Post <-> Tag
post_tags = Table(
    "post_tags",
    Base.metadata,
    # Added primary_key=True to enforce a unique composite constraint index
    Column("post_id", UUID(as_uuid=True), ForeignKey("posts.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", UUID(as_uuid=True), ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)
