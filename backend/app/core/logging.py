import logging
import sys
from app.config.config import settings


def setup_logging():
    """Configure structured logging format for backend services"""
    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)

    logging.basicConfig(
        level=log_level,
        format="[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s",
        handlers=[
            logging.StreamHandler(sys.stdout)
        ]
    )

    logger = logging.getLogger("smart_survey")
    logger.setLevel(log_level)
    logger.info("Structured logging framework initialized.")
    return logger
