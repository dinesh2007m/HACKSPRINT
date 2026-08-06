import sys
import os
from unittest.mock import patch

# Ensure backend root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, verify_token, validate_password_strength
from app.database.user_repository import UserRepository
from app.auth.routes import login, get_me, refresh_token, logout
from app.routers.user_routes import get_user_profile, update_user_profile, change_password
from app.schemas.auth import LoginRequest, RefreshTokenRequest
from app.schemas.user import ProfileUpdateRequest, PasswordChangeRequest
from app.dependencies.auth_deps import require_role
from fastapi import HTTPException


def test_phase2_auth_and_user_management():
    print("====================================================")
    print("    RUNNING BACKEND PHASE 2 AUTHENTICATION TESTS    ")
    print("====================================================")

    # 1. Test Password Hashing & Verification
    plain_pw = "secretPassword123"
    hashed_pw = hash_password(plain_pw)
    assert verify_password(plain_pw, hashed_pw), "Password verification failed"
    assert not verify_password("wrongPassword", hashed_pw), "Wrong password accepted incorrectly"
    print("[+] Password Hash & Verify: SUCCESS")

    # 2. Test Password Strength Validation
    valid, msg = validate_password_strength("short")
    assert not valid, "Short password should fail validation"
    valid_ok, _ = validate_password_strength("validPass123")
    assert valid_ok, "Valid password failed validation"
    print("[+] Password Strength Validation: SUCCESS")

    # 3. Test JWT Access Token & Refresh Token Creation / Verification
    claims = {"sub": "usr-test-01", "email": "user@example.com", "role": "Institution Admin"}
    acc_token = create_access_token(claims)
    ref_token = create_refresh_token(claims)

    decoded_acc = verify_token(acc_token, expected_type="access")
    assert decoded_acc is not None, "Access token verification failed"
    assert decoded_acc.get("sub") == "usr-test-01", "Access token sub mismatch"

    decoded_ref = verify_token(ref_token, expected_type="refresh")
    assert decoded_ref is not None, "Refresh token verification failed"
    print("[+] JWT Access Token & Refresh Token: SUCCESS")

    # Test user record for mocks
    mock_admin_user = {
        "id": "usr-test-01",
        "email": "admin@example.com",
        "password_hash": hash_password("password123"),
        "full_name": "Test Administrator",
        "role": "Institution Admin",
        "department": "IT Governance",
        "is_active": True,
    }

    mock_officer_user = {
        "id": "usr-test-02",
        "email": "officer@example.com",
        "password_hash": hash_password("password123"),
        "full_name": "Test Officer",
        "role": "Officer",
        "department": "Health",
        "is_active": True,
    }

    with patch.object(UserRepository, "get_by_email", side_effect=lambda email: mock_admin_user if email == "admin@example.com" else (mock_officer_user if email == "officer@example.com" else None)), \
         patch.object(UserRepository, "get_by_id", side_effect=lambda uid: mock_admin_user if uid == "usr-test-01" else (mock_officer_user if uid == "usr-test-02" else None)), \
         patch.object(UserRepository, "update_user", side_effect=lambda uid, fields: {**mock_admin_user, **fields}), \
         patch.object(UserRepository, "update_password", return_value=True):

        # 4. Test User Repository Lookup via Mocked Supabase Response
        admin_user = UserRepository.get_by_email("admin@example.com")
        assert admin_user is not None, "Admin user lookup failed"
        assert admin_user["role"] == "Institution Admin", "Admin role mismatch"
        print("[+] Database User Repository (Get By Email & ID): SUCCESS")

        # 5. Test Auth Router Login Endpoint
        login_req = LoginRequest(email="admin@example.com", password="password123")
        login_resp = login(login_req)
        assert "access_token" in login_resp, "Login response missing access_token"
        assert "refresh_token" in login_resp, "Login response missing refresh_token"
        assert login_resp["user"]["email"] == "admin@example.com", "User email mismatch in login response"
        print("[+] POST /auth/login Endpoint: SUCCESS")

        # Test Invalid Password Login (Should raise 401)
        try:
            login(LoginRequest(email="admin@example.com", password="wrongpassword"))
            assert False, "Invalid login did not raise 401 exception"
        except HTTPException as exc:
            assert exc.status_code == 401, f"Expected 401, got {exc.status_code}"

        # Test Unknown Email Login (Should raise 401)
        try:
            login(LoginRequest(email="unknown@example.com", password="password123"))
            assert False, "Unknown email did not raise 401 exception"
        except HTTPException as exc:
            assert exc.status_code == 401, f"Expected 401, got {exc.status_code}"
        print("[+] POST /auth/login Invalid Credentials Handling (401): SUCCESS")

        # 6. Test GET /auth/me Endpoint
        me_resp = get_me(admin_user)
        assert "user" in me_resp, "Missing user in /auth/me response"
        assert me_resp["user"]["email"] == "admin@example.com", "User payload mismatch in /auth/me"
        print("[+] GET /auth/me Endpoint: SUCCESS")

        # 7. Test POST /auth/refresh Endpoint
        refresh_claims = {"sub": "usr-test-01", "email": "admin@example.com", "role": "Institution Admin"}
        ref_token = create_refresh_token(refresh_claims)
        refresh_req = RefreshTokenRequest(refresh_token=ref_token)
        ref_resp = refresh_token(refresh_req)
        assert "access_token" in ref_resp, "Missing new access token in refresh response"
        print("[+] POST /auth/refresh Endpoint: SUCCESS")

        # 8. Test Role-Based Access Control (RBAC) Dependency
        admin_checker = require_role(["Super Admin", "Institution Admin"])
        allowed_admin = admin_checker(admin_user)
        assert allowed_admin["id"] == admin_user["id"], "Admin role check failed"

        officer_user = UserRepository.get_by_email("officer@example.com")
        officer_checker = require_role(["Officer"])
        allowed_officer = officer_checker(officer_user)
        assert allowed_officer["id"] == officer_user["id"], "Officer role check failed"

        # Test RBAC rejection
        try:
            admin_checker(officer_user)
            assert False, "Officer user bypassed Admin role check!"
        except HTTPException as exc:
            assert exc.status_code == 403, f"Expected 403 Forbidden, got {exc.status_code}"
        print("[+] Role-Based Access Control (RBAC 403 Protection): SUCCESS")

        # 9. Test User Profile Router Endpoints
        profile_resp = get_user_profile(admin_user)
        assert profile_resp["email"] == "admin@example.com", "User profile mismatch"

        update_req = ProfileUpdateRequest(full_name="Updated Administrator", department="IT Governance")
        updated_resp = update_user_profile(update_req, admin_user)
        assert updated_resp["name"] == "Updated Administrator", "Profile name update failed"
        print("[+] GET & PUT /users/me Profile Updates: SUCCESS")

        # 10. Test Password Change Endpoint
        pwd_req = PasswordChangeRequest(current_password="password123", new_password="newSecurePassword123")
        pwd_resp = change_password(pwd_req, admin_user)
        assert pwd_resp["success"], "Password change failed"
        print("[+] POST /users/me/change-password Endpoint: SUCCESS")

        # 11. Test POST /auth/logout Endpoint
        logout_resp = logout(admin_user)
        assert logout_resp["success"], "Logout failed"
        print("[+] POST /auth/logout Endpoint: SUCCESS")

    print("\n====================================================")
    print("  ALL BACKEND PHASE 2 AUTHENTICATION TESTS PASSED!  ")
    print("====================================================\n")


if __name__ == "__main__":
    test_phase2_auth_and_user_management()

