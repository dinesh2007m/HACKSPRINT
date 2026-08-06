import logging
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.user import UserProfileResponse, ProfileUpdateRequest, PasswordChangeRequest
from app.core.security import verify_password, hash_password, validate_password_strength
from app.database.user_repository import UserRepository
from app.dependencies.auth_deps import get_current_user

logger = logging.getLogger("smart_survey.user_routes")

router = APIRouter(prefix="/users", tags=["User Profile"])


@router.get(
    "/me", 
    response_model=UserProfileResponse,
    summary="Get User Profile",
    description="Fetch current authenticated user profile details."
)
def get_user_profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user.get("id"),
        "name": current_user.get("full_name") or current_user.get("name", ""),
        "email": current_user.get("email"),
        "role": current_user.get("role", "Citizen"),
        "department": current_user.get("department", ""),
        "is_active": current_user.get("is_active", True),
    }


@router.put(
    "/me", 
    response_model=UserProfileResponse,
    summary="Update User Profile",
    description="Update user profile attributes (full name, department)."
)
def update_user_profile(
    payload: ProfileUpdateRequest, 
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id")
    update_data = {}
    
    if payload.full_name is not None:
        update_data["full_name"] = payload.full_name
    if payload.department is not None:
        update_data["department"] = payload.department

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid profile fields provided for update.",
        )

    updated_user = UserRepository.update_user(user_id, update_data)
    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found or update failed.",
        )

    logger.info(f"Updated profile for user: {current_user.get('email')} -> {update_data}")

    return {
        "id": updated_user.get("id"),
        "name": updated_user.get("full_name") or updated_user.get("name", ""),
        "email": updated_user.get("email"),
        "role": updated_user.get("role"),
        "department": updated_user.get("department"),
        "is_active": updated_user.get("is_active", True),
    }


@router.post(
    "/me/change-password", 
    summary="Change Account Password",
    description="Verify current password and update to new hashed password."
)
def change_password(
    payload: PasswordChangeRequest, 
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id")
    email = current_user.get("email")

    db_user = UserRepository.get_by_id(user_id) or UserRepository.get_by_email(email)
    current_hash = db_user.get("password_hash") if db_user else None

    if not current_hash or not verify_password(payload.current_password, current_hash):
        logger.warning(f"Failed password change attempt for user: {email} (Incorrect current password)")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password verification failed.",
        )

    is_valid, err_msg = validate_password_strength(payload.new_password)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=err_msg,
        )

    new_hash = hash_password(payload.new_password)
    success = UserRepository.update_password(user_id, new_hash)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update password in database.",
        )

    logger.info(f"Password changed successfully for user: {email}")

    return {
        "success": True,
        "message": "Password updated successfully.",
    }

