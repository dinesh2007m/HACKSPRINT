import logging
import os
from typing import Optional, Dict, Any, List
from app.database.connection import supabase_client

logger = logging.getLogger("smart_survey.attachment_repository")


class AttachmentRepository:
    """Repository for response attachment metadata (`response_attachments` table) in Supabase"""

    @staticmethod
    def save_attachment_metadata(data: dict) -> Dict[str, Any]:
        """Save file attachment metadata reference in database in Supabase"""
        attachment_id = data.get("id") or f"ATT-{os.urandom(4).hex()}"
        record = {
            "id": attachment_id,
            "response_id": data.get("response_id"),
            "question_id": data.get("question_id"),
            "filename": data.get("filename"),
            "content_type": data.get("content_type", "application/octet-stream"),
            "size_bytes": data.get("size_bytes", 0),
            "storage_path": data.get("storage_path"),
            "created_at": data.get("created_at"),
        }

        if supabase_client:
            try:
                res = supabase_client.table("response_attachments").insert(record).execute()
                if res.data and len(res.data) > 0:
                    return res.data[0]
            except Exception as e:
                logger.error(f"Supabase attachment insert error: {e}")

        return record

    @staticmethod
    def get_attachments_by_response(response_id: str) -> List[Dict[str, Any]]:
        """Fetch all file attachment metadata for a given response from Supabase"""
        if not supabase_client or not response_id:
            return []

        try:
            res = supabase_client.table("response_attachments").select("*").eq("response_id", response_id).execute()
            return res.data or []
        except Exception as e:
            logger.error(f"Supabase fetch attachments error: {e}")
            return []

