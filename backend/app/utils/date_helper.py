from datetime import datetime, date
from typing import Optional


def get_current_iso_timestamp() -> str:
    """Get current UTC timestamp string in ISO 8601 format"""
    return datetime.utcnow().isoformat() + "Z"


def format_date_to_string(d: Optional[date] = None) -> str:
    """Format date object to standard YYYY-MM-DD string"""
    if d is None:
        d = date.today()
    return d.strftime("%Y-%m-%d")


def parse_iso_string(date_str: str) -> Optional[datetime]:
    """Parse ISO date string into datetime object"""
    try:
        return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
    except Exception:
        return None
