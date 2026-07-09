from pydantic import BaseModel, Field, EmailStr, field_validator, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime
from enum import Enum

# Use the same Enum from your model for type safety
class UserRole(str, Enum):
    ADMIN = "admin"
    AUTHOR = "author"

class ProfileRead(BaseModel):
    name: str
    avatar_id: Optional[str] = None
    avatar_url: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class AuthRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=24, description="Must include at least one number")
    name: str = Field(..., min_length=2, max_length=50)
    role: UserRole = UserRole.AUTHOR

    @field_validator('password')
    @classmethod
    def validate_password_complexity(cls, v: str) -> str:
        if not any(char.isdigit() for char in v):
            raise ValueError('Password must contain at least one number')
        if not any(char.isupper() for char in v):
            raise ValueError('Password must contain at least one uppercase letter')
        return v

    @field_validator('name')
    @classmethod
    def sanitize_name(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError('Name cannot be empty or just whitespace')
        return stripped

class AuthLogin(BaseModel):
    email: EmailStr
    password: str

class VerifyOTP(BaseModel):
    email: EmailStr
    otp: str = Field(..., min_length=6, max_length=6)

    @field_validator("otp")
    @classmethod
    def validate_otp(cls, v):
        if not v.isdigit():
            raise ValueError("OTP must be numeric")
        return v

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    user_id: str
    role: UserRole

class UserRead(BaseModel):
    id: UUID
    email: EmailStr
    role: UserRole  # Use Enum here so frontend knows exactly what values to expect
    is_active: bool
    is_verified: bool
    created_at: datetime
    profile: Optional[ProfileRead] = None
    
    model_config = ConfigDict(from_attributes=True)

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2)
    avatar_id: Optional[str] = None
    avatar_url: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str = Field(..., min_length=8, max_length=24)

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v):
        if not any(char.isdigit() for char in v):
            raise ValueError("Must include a number")
        return v
    
class ResendOTPRequest(BaseModel):
    email: EmailStr

class GoogleAuthRequest(BaseModel):
    token_str: str

class LoginResponse(BaseModel):
    access_token: str
    user: UserRead

class UpdateAvatarRequest(BaseModel):
    avatar_id: Optional[str] = None
    avatar_url: Optional[str] = None