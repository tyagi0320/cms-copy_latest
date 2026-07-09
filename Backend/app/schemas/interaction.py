from pydantic import BaseModel, Field, field_validator, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional

class UserMinimalRead(BaseModel):
    id: UUID
    name: str
    avatar_url: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class CommentCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=1000)
    
    @field_validator('content')
    @classmethod
    def sanitize_and_validate(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError('Comment content cannot be empty or whitespace')
        return stripped

class CommentRead(BaseModel):
    id: UUID
    content: str
    post_id: UUID
    user_id: Optional[UUID] = None
    user_profile: Optional[UserMinimalRead] = Field(None, alias="user_detail")
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

class LikeToggle(BaseModel):
    post_id: UUID

class LikeResponse(BaseModel):
    post_id: UUID
    total_likes: int
    is_liked_by_me: bool
