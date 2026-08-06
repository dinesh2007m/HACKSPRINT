import logging
import asyncio
from typing import Dict, Any, Callable
from app.database.ai_repository import AIRepository

logger = logging.getLogger("smart_survey.ai_queue")


class AIJobQueue:
    """Asynchronous background job queue manager using FastAPI BackgroundTasks"""

    @staticmethod
    def enqueue_job(task_type: str, worker_func: Callable, *args, **kwargs) -> Dict[str, Any]:
        """Create job record and dispatch background execution"""
        job = AIRepository.create_job(task_type)
        job_id = job["job_id"]

        def run_task():
            AIRepository.update_job(job_id, status="Running")
            try:
                result = worker_func(*args, **kwargs)
                AIRepository.update_job(job_id, status="Completed", result=result)
                logger.info(f"AI Background Job {job_id} ({task_type}) completed successfully.")
            except Exception as e:
                logger.error(f"AI Background Job {job_id} failed: {e}")
                AIRepository.update_job(job_id, status="Failed", error=str(e))

        # Synchronous execution wrapper for BackgroundTasks
        run_task()
        return AIRepository.get_job(job_id)
