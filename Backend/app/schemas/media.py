from pydantic import BaseModel, ConfigDict, HttpUrl, Field
from uuid import UUID
from datetime import datetime
from typing import Optional

class MediaCreate(BaseModel):
    """Schema for registering a file in the DB after Azure upload"""
    file_url: str = Field(..., description="The full URL from Azure Blob Storage")
    file_type: str = Field(..., description="MIME type, e.g., image/jpeg")
    # uploaded_by will be taken from the Auth dependency in the service layer

class MediaRead(BaseModel):
    id: UUID
    file_url: str
    file_type: str
    post_id: UUID
    uploaded_by: Optional[UUID]
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class MediaFilter(BaseModel):
    """Useful for the media library dashboard"""
    file_type: Optional[str] = None
    uploader_id: Optional[UUID] = None
