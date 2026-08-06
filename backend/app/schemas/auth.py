from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Any


class LoginRequest(BaseModel):
    email: EmailStr = Field(..., example="admin@example.com")
    password: str = Field(..., min_length=6, example="password123")


class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., description="Valid JWT refresh token")


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    user: dict


class TokenData(BaseModel):
    sub: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    type: Optional[str] = "access"
