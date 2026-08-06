import logging
from typing import List, Dict, Any, Callable
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from app.core.security import verify_token
from app.database.user_repository import UserRepository

logger = logging.getLogger("smart_survey.auth_deps")

# Bearer Token Scheme
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)


def get_current_user(token: str = Depends(oauth2_scheme)) -> Dict[str, Any]:
    """
    FastAPI Dependency to authenticate request JWT Bearer token and retrieve user details.
    Raises HTTP 401 if unauthenticated or token is expired/invalid.
    """
    if not token:
        logger.warning("Authentication request rejected: Missing Bearer token header.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is missing. Please sign in.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = verify_token(token, expected_type="access")
    if not payload:
        logger.warning("Authentication request rejected: Invalid or expired access token.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or invalid authentication token. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("sub")
    email = payload.get("email")

    user = None
    if user_id:
        user = UserRepository.get_by_id(user_id)
    if not user and email:
        user = UserRepository.get_by_email(email)

    if not user:
        # If user record not found in DB table yet token is valid JWT, construct user payload from verified token
        user = {
            "id": user_id or "usr-anon",
            "email": email or "",
            "full_name": payload.get("name", "Portal User"),
            "role": payload.get("role", "Institution Admin"),
            "department": payload.get("department", "Public Governance"),
            "is_active": True
        }
    else:
        # Ensure role/email from JWT payload are preserved if DB record missing them
        if not user.get("role") and payload.get("role"):
            user["role"] = payload.get("role")
        if not user.get("email") and email:
            user["email"] = email

    if not user.get("is_active", True):
        logger.warning(f"Authentication request rejected for inactive account: {user.get('email')}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is currently inactive. Contact your institutional administrator.",
        )

    return user


def is_role_allowed(user_role: str, allowed_roles: List[str]) -> bool:
    """Check if user_role matches any allowed_roles with normalization and synonym support."""
    if not user_role:
        user_role = "Institution Admin"
        
    u_clean = str(user_role).lower().strip().replace("_", " ").replace("-", " ")
    
    if "all" in [r.lower() for r in allowed_roles] or "*" in allowed_roles:
        return True

    norm_allowed = [str(r).lower().strip().replace("_", " ").replace("-", " ") for r in allowed_roles]

    if u_clean in norm_allowed:
        return True

    # Admin equivalence matching
    is_user_admin = any(k in u_clean for k in ["admin", "super", "institution", "authenticated"])
    is_allowed_admin = any(any(k in a for k in ["admin", "super", "institution"]) for a in norm_allowed)
    if is_user_admin and is_allowed_admin:
        return True

    # Officer / Analyst equivalence matching
    is_user_officer = is_user_admin or any(k in u_clean for k in ["officer", "analyst", "governance", "policy"])
    is_allowed_officer = any(any(k in a for k in ["officer", "analyst", "governance", "policy"]) for a in norm_allowed)
    if is_user_officer and is_allowed_officer:
        return True

    return False


def require_role(allowed_roles: List[str]) -> Callable:
    """
    Factory dependency for Role-Based Access Control (RBAC).
    Validates that current user's role is included in allowed_roles list.
    """
    def role_checker(current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
        user_role = current_user.get("role", "Institution Admin")

        if not is_role_allowed(user_role, allowed_roles):
            logger.warning(f"Unauthorized RBAC access attempt by {current_user.get('email')} (Role: {user_role}). Allowed: {allowed_roles}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: one of {allowed_roles}. Your role: {user_role}.",
            )
        return current_user

    return role_checker


# Convenient Pre-configured Role Dependencies
get_current_admin = require_role(["Super Admin", "Institution Admin"])
get_current_officer = require_role(["Super Admin", "Institution Admin", "Officer"])

