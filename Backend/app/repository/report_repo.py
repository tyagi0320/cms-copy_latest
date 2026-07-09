from sqlalchemy.orm import Session
from uuid import UUID
from app.models.report import Report, ReportStatusEnum
from app.schemas.report import ReportCreate

class ReportRepository:
    def __init__(self, db: Session):
        self.db = db

    def has_pending_report(self, reporter_id: UUID, target_id: UUID, target_type: str) -> bool:
        return self.db.query(Report).filter(
            Report.reporter_id == reporter_id,
            Report.target_id == target_id,
            Report.target_type == target_type,
            Report.status == ReportStatusEnum.PENDING
        ).first() is not None

    def create(self, reporter_id: UUID, obj_in: ReportCreate) -> Report:
        db_obj = Report(
            reporter_id=reporter_id,
            reported_user_id=obj_in.reported_user_id,
            target_type=obj_in.target_type.upper(),
            target_id=obj_in.target_id,
            violation_type=obj_in.violation_type,
            details=obj_in.details
        )
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj
        
