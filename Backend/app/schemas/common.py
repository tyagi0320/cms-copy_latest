from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel, Field

T = TypeVar("T")

class WrappedResponse(BaseModel, Generic[T]):
    """Standard success response wrapper"""
    success: bool = True
    data: Optional[T] = None
    message: str = "Operation successful"

class ErrorDetail(BaseModel):
    """Structured error details for frontend debugging"""
    code: str = Field(..., description="Machine-readable error code (e.g., 'AUTH_FAILED')")
    message: str = Field(..., description="Human-readable error message")
    details: Optional[Any] = None # Useful for validation error lists

class WrappedErrorResponse(BaseModel):
    """Standard error response wrapper"""
    success: bool = False
    error: ErrorDetail

class PaginationMeta(BaseModel):
    """Metadata for paginated lists"""
    total: int
    page: int
    size: int
    pages: int

class PaginatedResponse(WrappedResponse, Generic[T]):
    """Wrapper for list-based data with pagination"""
    meta: Optional[PaginationMeta] = None
