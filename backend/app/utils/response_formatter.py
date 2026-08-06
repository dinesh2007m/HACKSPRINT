from typing import Any, Optional
from datetime import datetime
from fastapi.responses import JSONResponse


def success_response(data: Any = None, message: str = "Success", status_code: int = 200) -> JSONResponse:
    """Format standardized success JSON response payload"""
    return JSONResponse(
        status_code=status_code,
        content={
            "success": True,
            "message": message,
            "data": data,
            "timestamp": datetime.utcnow().isoformat(),
        },
    )


def error_response(message: str = "Error", status_code: int = 400, detail: Any = None) -> JSONResponse:
    """Format standardized error JSON response payload"""
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "status_code": status_code,
            "error": message,
            "detail": detail,
            "timestamp": datetime.utcnow().isoformat(),
        },
    )
