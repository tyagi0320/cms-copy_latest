from sqlalchemy.orm import Session
from app.models.audit_log import AdminAuditLog
from app.schemas.audit_log import AuditLogCreate
from uuid import UUID
from typing import List, Optional

class AuditLogRepository:

    def save_log(self, db: Session, schema_data: AuditLogCreate) -> AdminAuditLog:
        """Saves a raw log entry safely inside PostgreSQL."""
        db_log = AdminAuditLog(
            admin_id=schema_data.admin_id,
            action=schema_data.action,
            violation_type=schema_data.violation_type,
            target_type=schema_data.target_type,
            target_id=schema_data.target_id,
            target_author_id=schema_data.target_author_id,
            meta_data=schema_data.meta_data
        )
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        return db_log

    def get_logs_by_offender(self, db: Session, author_id: UUID, limit: int = 50) -> List[AdminAuditLog]:
        """Fetches all violation activities tied to an individual user."""
        return db.query(AdminAuditLog)\
                 .filter(AdminAuditLog.target_author_id == author_id)\
                 .order_by(AdminAuditLog.created_at.desc())\
                 .limit(limit).all()
