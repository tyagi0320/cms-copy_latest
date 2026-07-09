import uuid
from enum import Enum
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Enum as SQLEnum, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base import Base

from app.models.enums import ViolationTypeEnum, ReportStatusEnum


class Report(Base):
    __tablename__ = "reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    reporter_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reported_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    
    target_type = Column(String, nullable=False, index=True) # "POST", "COMMENT", "USER"
    target_id = Column(UUID(as_uuid=True), nullable=False, index=True) 
    
    violation_type = Column(SQLEnum(ViolationTypeEnum, name="violation_type_enum"), default=ViolationTypeEnum.NONE, nullable=False, index=True)
    details = Column(String, nullable=True)
    status = Column(SQLEnum(ReportStatusEnum, name="report_status_enum"), default=ReportStatusEnum.PENDING, nullable=False, index=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    reporter = relationship("User", foreign_keys=[reporter_id])
    reported_user = relationship("User", foreign_keys=[reported_user_id])

# PostgreSQL partial index: Prevents duplicate reports ONLY while status is PENDING
Index(
    'idx_unique_pending_report',
    Report.reporter_id,
    Report.target_id,
    Report.target_type,
    unique=True,
    postgresql_where=(Report.status == 'PENDING')
)
