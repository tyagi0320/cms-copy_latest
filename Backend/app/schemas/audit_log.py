from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime
from typing import Optional, Dict, Any

class AuditLogCreate(BaseModel):
    admin_id: Optional[UUID] = None
    action: str
    violation_type: str = "NONE"
    target_type: str
    target_id: Optional[UUID] = None
    target_author_id: Optional[UUID] = None
    meta_data: Optional[Dict[str, Any]] = None

class AuditLogResponse(BaseModel):
    id: UUID
    action: str
    violation_type: str
    target_type: str
    target_id: Optional[UUID]
    meta_data: Optional[Dict[str, Any]]
    created_at: datetime
    
    # Front-end compliance requirements mapping
    user_id: Optional[UUID] = Field(
        None, 
        alias="user_id", 
        description="The actor/admin who initiated the action sequence."
    )
    target_author_id: Optional[UUID] = Field(
        None, 
        description="The target author or user who committed the violation."
    )

    class Config:
        from_attributes = True
        populate_by_name = True

    @classmethod
    def model_validate(cls, obj: Any, **kwargs: Any):
        """Custom validator to dynamically set the frontend 'user_id' property from 'admin_id'."""
        instance = super().model_validate(obj, **kwargs)
        if hasattr(obj, "admin_id"):
            instance.user_id = obj.admin_id
        return instance
