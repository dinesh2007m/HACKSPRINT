from pydantic import BaseModel
from typing import Generic, TypeVar, Optional, Any
from datetime import datetime

T = TypeVar("T")


class SuccessResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Success"
    data: Optional[T] = None
    timestamp: str = datetime.utcnow().isoformat()


class ErrorResponse(BaseModel):
    success: bool = False
    status_code: int
    error: str
    detail: Optional[Any] = None
    timestamp: str = datetime.utcnow().isoformat()
