from fastapi import HTTPException, status
from uuid import UUID
from app.repository.report_repo import ReportRepository
from app.schemas.report import ReportCreate
from app.models.report import Report
from app.utils.redis_client import redis_client  

class ReportService:
    def __init__(self, report_repo: ReportRepository):
        self.report_repo = report_repo

    async def file_new_report(self, current_user_id: UUID, report_data: ReportCreate) -> Report:
        # Rule 1: Prevent self-reporting
        if current_user_id == report_data.reported_user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot file a content violation report against yourself."
            )

        target_type_str = report_data.target_type.value.upper()

        # Rule 2: Enforce target-type validation constraints
        if target_type_str not in ["POST", "COMMENT", "USER"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid report target type specified."
            )

        # Rule 3: Redis Rate Limiting (Max 20 reports per 5 minutes / 300 seconds)
        limit_key = f"rl:report:{current_user_id}"
        if await redis_client.is_rate_limited(limit_key, limit=5, window=300):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="You are submitting reports too quickly. Please wait a few minutes before trying again."
            )

        # Rule 4: Check for active unresolved duplicates via Repository
        if self.report_repo.has_pending_report(current_user_id, report_data.target_id, target_type_str):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You have already submitted a report for this item. It is currently under admin review."
            )

        return self.report_repo.create(reporter_id=current_user_id, obj_in=report_data)
