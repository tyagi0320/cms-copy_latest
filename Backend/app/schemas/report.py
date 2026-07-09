from enum import Enum
from pydantic import BaseModel, Field, field_validator
from uuid import UUID
from datetime import datetime
from app.models.enums import ViolationTypeEnum, ReportStatusEnum

# 1. Explicit Enum for targets so Swagger builds clean dropdown boxes
class TargetTypeEnum(str, Enum):
    POST = "POST"
    COMMENT = "COMMENT"
    USER = "USER"

class ReportCreate(BaseModel):
    target_type: TargetTypeEnum = Field(..., description="Select the type of content being reported")
    target_id: UUID = Field(..., description="Paste the UUID of the post or comment here")
    reported_user_id: UUID = Field(..., description="Paste the UUID of the content author here")
    violation_type: ViolationTypeEnum = Field(..., description="Select the rule violation category")
    details: str | None = Field(None, max_length=500, description="Optional description of the issue")

    # FIX: Pre-processes incoming form string tokens to uppercase to match Enums perfectly
    @field_validator("target_type", mode="before")
    @classmethod
    def normalize_target_type(cls, value: str) -> str:
        if isinstance(value, str):
            return value.upper()
        return value

class ReportResponse(BaseModel):
    id: UUID
    reporter_id: UUID
    reported_user_id: UUID
    target_type: TargetTypeEnum
    target_id: UUID
    violation_type: ViolationTypeEnum
    details: str | None
    status: ReportStatusEnum
    created_at: datetime

    class Config:
        from_attributes = True

class UserReportStatusResponse(BaseModel):
    id: UUID
    target_type: TargetTypeEnum
    target_id: UUID
    violation_type: ViolationTypeEnum
    status: ReportStatusEnum
    created_at: datetime

    class Config:
        from_attributes = True
