import sys
import os

# Ensure backend root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.config.config import settings
from app.core.security import hash_password, verify_password, create_access_token, decode_access_token
from app.database.connection import get_db_status
from app.main import health_check


def test_foundation():
    print("--- Running Backend Phase 1 Foundation Verification ---")

    # 1. Config Check
    print(f"[+] Config Loaded - Port: {settings.API_PORT}, Environment: {settings.ENVIRONMENT}")

    # 2. Database Connection Health Check
    status, details = get_db_status()
    print(f"[+] Database Status: {status} ({details.get('provider')})")

    # 3. Security & Hashing Check
    hashed = hash_password("password123")
    assert verify_password("password123", hashed), "Password verification failed"
    print("[+] Password Hashing & Verification: SUCCESS")

    # 4. JWT Token Check
    token = create_access_token({"sub": "usr-test-01", "role": "Institution Admin"})
    payload = decode_access_token(token)
    assert payload is not None, "JWT token decoding failed"
    print(f"[+] JWT Token Creation & Decoding: SUCCESS (token: {token[:25]}...)")

    # 5. Health Check Endpoint
    health_resp = health_check()
    assert health_resp["status"] == "healthy", "Health endpoint status invalid"
    assert health_resp["version"] == "1.0.0", "Health endpoint version invalid"
    print(f"[+] GET /health Endpoint Response: {health_resp}")

    print("--- All Foundation Verifications Passed Successfully! ---")

if __name__ == "__main__":
    test_foundation()
