from sqlalchemy.orm import Session
from app.repository.audit_log import AuditLogRepository
from app.schemas.audit_log import AuditLogCreate
from uuid import UUID
from typing import Optional, Dict, Any

class AuditLogService:
    def __init__(self):
        self.repo = AuditLogRepository()

    def log_admin_event(
        self,
        db: Session,
        action: str,
        target_type: str,
        admin_id: Optional[UUID] = None,
        target_id: Optional[UUID] = None,
        target_author_id: Optional[UUID] = None,
        violation_type: str = "NONE",
        meta_data: Optional[Dict[str, Any]] = None
    ):
        """Orchestrates structured audit payload dispatches."""
        payload = AuditLogCreate(
            admin_id=admin_id,
            action=action,
            violation_type=violation_type,
            target_type=target_type,
            target_id=target_id,
            target_author_id=target_author_id,
            meta_data=meta_data
        )
        return self.repo.save_log(db=db, schema_data=payload)
