from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "Institution Admin"
    department: str = "Department of Public Governance"


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)


class UserResponse(UserBase):
    id: str
    is_active: bool = True
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserProfileResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str
    department: str
    is_active: bool = True


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(None, example="Senior Governance Administrator")
    department: Optional[str] = Field(None, example="Department of Public Governance")


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=6)
    new_password: str = Field(..., min_length=6)
