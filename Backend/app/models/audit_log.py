import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, JSON, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base import Base

class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    admin_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    action = Column(String, nullable=False, index=True) 
    violation_type = Column(String, default="NONE", nullable=False, index=True)
    target_type = Column(String, nullable=False, index=True) 
    target_id = Column(UUID(as_uuid=True), nullable=True, index=True) 
    target_author_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    meta_data = Column(JSON, nullable=True) 
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    # Database relationships
    admin_user = relationship("User", foreign_keys=[admin_id])
    target_author_user = relationship("User", foreign_keys=[target_author_id])

# Database-level composite index for blazing-fast analytics queries
Index('idx_admin_audit_logs_lookup', AdminAuditLog.target_author_id, AdminAuditLog.violation_type, AdminAuditLog.created_at.desc())
