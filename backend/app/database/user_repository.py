import logging
from typing import Optional, Dict, Any
from datetime import datetime
from app.database.connection import supabase_client
from app.core.security import hash_password

logger = logging.getLogger("smart_survey.user_repository")


class UserRepository:
    """Repository pattern for database operations against the `users` table in Supabase"""

    @staticmethod
    def get_by_email(email: str) -> Optional[Dict[str, Any]]:
        """Fetch user record by email address from Supabase users table"""
        if not supabase_client or not email:
            return None
        clean_email = email.strip().lower()
        try:
            res = supabase_client.table("users").select("*").eq("email", clean_email).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
        except Exception as e:
            logger.error(f"Supabase user query error for email {clean_email}: {e}")
        return None

    @staticmethod
    def get_by_id(user_id: str) -> Optional[Dict[str, Any]]:
        """Fetch user record by user ID from Supabase users table"""
        if not supabase_client or not user_id:
            return None
        try:
            res = supabase_client.table("users").select("*").eq("id", user_id).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
        except Exception as e:
            logger.error(f"Supabase user query error for ID {user_id}: {e}")
        return None

    @staticmethod
    def create_user(user_data: dict) -> Optional[Dict[str, Any]]:
        """Create new user record in Supabase database"""
        if not supabase_client:
            return None
        email = user_data.get("email", "").strip().lower()
        new_user = {
            "id": user_data.get("id") or f"usr-{int(datetime.utcnow().timestamp())}",
            "email": email,
            "full_name": user_data.get("full_name", "Portal User"),
            "password_hash": user_data.get("password_hash") or hash_password(user_data.get("password", "")),
            "role": user_data.get("role", "Citizen"),
            "department": user_data.get("department", "Public Services"),
            "is_active": True,
            "created_at": datetime.utcnow().isoformat(),
        }

        try:
            res = supabase_client.table("users").insert(new_user).execute()
            if res.data and len(res.data) > 0:
                logger.info(f"User {email} created in Supabase database.")
                return res.data[0]
            return new_user
        except Exception as e:
            logger.error(f"Failed to insert user in Supabase: {e}")
            return None

    @staticmethod
    def update_user(user_id: str, fields: dict) -> Optional[Dict[str, Any]]:
        """Update existing user fields in Supabase database"""
        if not supabase_client or not user_id:
            return None
        try:
            res = supabase_client.table("users").update(fields).eq("id", user_id).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
            return UserRepository.get_by_id(user_id)
        except Exception as e:
            logger.error(f"Supabase update user error for ID {user_id}: {e}")
            return None

    @staticmethod
    def update_password(user_id: str, hashed_password: str) -> bool:
        """Update user hashed password in Supabase database"""
        return UserRepository.update_user(user_id, {"password_hash": hashed_password}) is not None

