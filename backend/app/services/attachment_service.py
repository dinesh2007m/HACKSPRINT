import logging
from typing import Dict, Any, Tuple
from app.database.attachment_repository import AttachmentRepository

logger = logging.getLogger("smart_survey.attachment_service")

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB limit
ALLOWED_CONTENT_TYPES = [
    "image/jpeg", "image/png", "image/webp", "image/heic",
    "application/pdf", "text/csv", "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]


class AttachmentService:
    """Service layer for validating and tracking file attachment metadata"""

    @staticmethod
    def validate_attachment_metadata(meta: dict) -> Tuple[bool, str]:
        """Validate attachment size and file format rules"""
        if not meta:
            return True, ""

        size = meta.get("size_bytes", 0)
        if size > MAX_FILE_SIZE_BYTES:
            return False, f"File size ({size / (1024*1024):.1f} MB) exceeds maximum limit of 10 MB."

        content_type = meta.get("content_type", "").lower()
        if content_type and content_type not in ALLOWED_CONTENT_TYPES:
            return False, f"Unsupported file format '{content_type}'."

        return True, ""

    @staticmethod
    def record_attachment(response_id: str, question_id: str, meta: dict) -> Dict[str, Any]:
        """Save validated attachment metadata in database repository"""
        meta_payload = {
            "response_id": response_id,
            "question_id": question_id,
            "filename": meta.get("filename", "attached_file"),
            "content_type": meta.get("content_type", "image/jpeg"),
            "size_bytes": meta.get("size_bytes", 0),
            "storage_path": meta.get("storage_path", f"survey-assets/{response_id}/{meta.get('filename')}"),
        }
        return AttachmentRepository.save_attachment_metadata(meta_payload)
