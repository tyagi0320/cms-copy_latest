import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.db.database import Base
from app.models.base import post_categories, post_tags

def get_utc_now():
    return datetime.now(timezone.utc)

class Template(Base):
    __tablename__ = "templates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, unique=True, nullable=False)
    schema = Column(JSONB, nullable=False)  
    created_at = Column(DateTime(timezone=True), default=get_utc_now) # Enforced explicit timezones

    posts = relationship("Post", back_populates="template")


class Category(Base):
    __tablename__ = "categories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=get_utc_now)


class Tag(Base):
    __tablename__ = "tags"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=get_utc_now)


class Post(Base):
    __tablename__ = "posts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String, index=True, nullable=False)
    content = Column(JSONB, nullable=False)  
    status = Column(String, default="draft", index=True) 
    
    author_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True) 
    template_id = Column(UUID(as_uuid=True), ForeignKey("templates.id", ondelete="SET NULL"), index=True) 
    
    published_at = Column(DateTime(timezone=True), nullable=True)
    is_deleted = Column(Boolean, default=False, index=True) # Indexed for fast soft-delete filtering
    created_at = Column(DateTime(timezone=True), default=get_utc_now)
    updated_at = Column(DateTime(timezone=True), default=get_utc_now, onupdate=get_utc_now)

    # Relationships
    author = relationship("User", back_populates="posts")
    template = relationship("Template", back_populates="posts")
    
    # Many-to-Many using the junction tables cleanly via secondary parameterization
    categories = relationship("Category", secondary=post_categories, backref="posts")
    tags = relationship("Tag", secondary=post_tags, backref="posts")
    media = relationship("Media", back_populates="post", cascade="all, delete")

