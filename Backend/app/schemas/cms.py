from pydantic import BaseModel, Field, field_validator, ConfigDict
from typing import List, Dict, Any, Optional
from uuid import UUID
from datetime import datetime
from enum import Enum
from app.utils.cms_constants import ALLOWED_BLOCK_TYPES, SECTION_TYPE

# ENUMS
class PostStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"

# Taxonomy
class CategoryRead(BaseModel):
    id: UUID
    name: str

    model_config = ConfigDict(from_attributes=True)

class TagRead(BaseModel):
    id: UUID
    name: str

    model_config = ConfigDict(from_attributes=True)

# Template Create
class TemplateCreate(BaseModel):
    name: str
    schema_definition: Dict[str, Any] = Field(..., alias="schema")

    model_config = ConfigDict(populate_by_name=True)

# Template Read
class TemplateRead(BaseModel):
    id: UUID
    name: str
    schema_definition: Dict[str, Any] = Field(..., alias="schema")

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

# Block
class Block(BaseModel):
    id: str
    type: str
    data: Dict[str, Any]

    @field_validator("type")
    @classmethod
    def validate_block_type(cls, v: str):
        if v not in ALLOWED_BLOCK_TYPES:
            raise ValueError(f"Invalid block type: {v}")
        return v

# Column
class ColumnData(BaseModel):
    id: str
    blocks: List[Block]

    @field_validator("blocks")
    @classmethod
    def validate_blocks(cls, v):
        if v is None:
            raise ValueError("Blocks cannot be null")
        return v

# Section Data
class SectionData(BaseModel):
    columns: List[ColumnData]

    @field_validator("columns")
    @classmethod
    def validate_columns(cls, v):
        if v is None:
            raise ValueError("Columns cannot be null")
        return v

# Section
class Section(BaseModel):
    id: str
    type: str
    data: SectionData

    @field_validator("type")
    @classmethod
    def validate_section_type(cls, v):
        if v != SECTION_TYPE:  
            raise ValueError(f"Top-level type must be '{SECTION_TYPE}'")
        return v

# Posts (Page builder)
class PostBase(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    content: List[Section]=[]
    template_id: UUID


class PostCreate(PostBase):
    category_ids: List[UUID] = []
    tag_names: List[str] = []


class PostUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=5, max_length=200)
    content: Optional[List[Section]] = None
    status: Optional[PostStatus] = None
    category_ids: Optional[List[UUID]] = None
    tag_names: Optional[List[str]] = None


class AuthorSummary(BaseModel):
    id: UUID
    name: str
    avatar_url: str| None=None
    
    
class PostRead(BaseModel):
    id: UUID
    title: str
    content: List[Section]
    status: PostStatus
    author_id: Optional[UUID]
    template_id: UUID
    categories: List[CategoryRead] = []
    tags: List[TagRead] = []
    published_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    is_deleted: bool
    author_name: str
    author_avatar: str | None=None
    like_count: int=0
    comment_count: int=0
    is_liked_by_me: bool = False
    author_avatar: str| None=None
    author_id: str | None=None

    model_config = ConfigDict(from_attributes=True)

