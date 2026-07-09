import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import Base

def get_utc_now():
    return datetime.now(timezone.utc)

class Media(Base):
    __tablename__ = "media"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    file_url = Column(String, nullable=False)
    file_type = Column(String, nullable=False)

    #  NEW: link to post
    post_id = Column(
        UUID(as_uuid=True),
        ForeignKey("posts.id", ondelete="CASCADE"),
        nullable=False
    )

    #  KEEP THIS (optional but useful)
    uploaded_by = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL")
    )

    created_at = Column(DateTime, default=get_utc_now)

    #  Relationships
    uploader = relationship("User", back_populates="media")
    post = relationship("Post", back_populates="media")  
