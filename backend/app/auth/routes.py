import logging
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.auth import LoginRequest, TokenResponse, RefreshTokenRequest
from app.core.security import (
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_token
)
from app.database.user_repository import UserRepository
from app.dependencies.auth_deps import get_current_user

logger = logging.getLogger("smart_survey.auth_routes")

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Portal User Login",
    description="Authenticate user with email and password, returning JWT access & refresh tokens."
)
def login(payload: LoginRequest):
    email = payload.email.strip().lower()

    user = UserRepository.get_by_email(email)

    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        logger.warning(f"Failed login attempt for email: {email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.get("is_active", True):
        logger.warning(f"Login attempt on inactive account: {email}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact system administrator.",
        )

    token_claims = {
        "sub": user["id"],
        "email": user["email"],
        "name": user.get("full_name") or user.get("name", ""),
        "role": user.get("role", "Citizen"),
        "department": user.get("department", ""),
    }

    access_token = create_access_token(token_claims)
    refresh_token = create_refresh_token(token_claims)

    logger.info(f"Successful login for user: {email} (Role: {user.get('role')})")

    user_payload = {
        "id": user["id"],
        "name": user.get("full_name") or user.get("name", ""),
        "email": user["email"],
        "role": user.get("role", "Citizen"),
        "department": user.get("department", ""),
    }

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user_payload,
    }


@router.post(
    "/logout",
    summary="Logout Session",
    description="Teardown current session token and log out user."
)
def logout(current_user: dict = Depends(get_current_user)):
    logger.info(f"User logged out: {current_user.get('email')}")
    return {
        "success": True,
        "message": "Successfully logged out authentication session."
    }


@router.get(
    "/me",
    response_model=dict,
    summary="Get Current User Profile",
    description="Retrieve profile details for currently authenticated user."
)
def get_me(current_user: dict = Depends(get_current_user)):
    user_payload = {
        "id": current_user.get("id"),
        "name": current_user.get("full_name") or current_user.get("name", ""),
        "email": current_user.get("email"),
        "role": current_user.get("role", "Citizen"),
        "department": current_user.get("department", ""),
        "is_active": current_user.get("is_active", True),
    }
    return {"user": user_payload}


@router.post(
    "/refresh",
    summary="Refresh Access Token",
    description="Exchange a valid refresh token for a new access token."
)
def refresh_token(payload: RefreshTokenRequest):
    decoded = verify_token(payload.refresh_token, expected_type="refresh")
    if not decoded:
        logger.warning("Invalid or expired refresh token presented.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is expired or invalid. Please sign in again.",
        )

    user = UserRepository.get_by_id(decoded.get("sub", ""))
    if not user and decoded.get("email"):
        user = UserRepository.get_by_email(decoded.get("email"))

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account no longer exists.",
        )

    token_claims = {
        "sub": user["id"],
        "email": user["email"],
        "role": user.get("role", "Citizen"),
    }

    new_access_token = create_access_token(token_claims)

    logger.info(f"Refreshed access token for user ID: {user['id']}")

    return {
        "access_token": new_access_token,
        "token_type": "bearer",
    }