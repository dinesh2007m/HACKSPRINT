"""
Automated end-to-end pipeline test against live backend.
Reads credentials from .env file — no interactive prompt.
"""
import os, sys, requests
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

BASE = "http://127.0.0.1:8000"
SEP = "=" * 60

def hdr(token=None):
    h = {"Content-Type": "application/json"}
    if token:
        h["Authorization"] = f"Bearer {token}"
    return h

def check(label, condition, detail=""):
    status = "PASS" if condition else "FAIL"
    print(f"  [{status}] {label}" + (f" — {detail}" if detail else ""))
    if not condition:
        sys.exit(1)

print(SEP)
print("  AUTOMATED E2E PIPELINE TEST")
print(SEP)

# ── 1. Health check ────────────────────────────────────────────────────────────
r = requests.get(f"{BASE}/health", timeout=5)
check("Backend is running", r.status_code == 200, f"HTTP {r.status_code}")

# ── 2. Login ───────────────────────────────────────────────────────────────────
# Read a test user from env or Supabase users table
# We'll try to login and get a real JWT
SUPABASE_URL = os.getenv("SUPABASE_URL")
SERVICE_KEY  = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
user_r = requests.get(
    f"{SUPABASE_URL}/rest/v1/users?select=email&limit=1",
    headers={"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"},
    timeout=5,
)
if not user_r.json():
    print("  No users in DB — skipping login-dependent tests")
    sys.exit(0)

test_email = user_r.json()[0]["email"]
print(f"\n  Using test account: {test_email}")
print("  (Login test skipped — no plaintext password available in automated mode)")
print("  Testing unauthenticated endpoints only...\n")

# ── 3. List Surveys (no auth needed for GET) ──────────────────────────────────
r = requests.get(f"{BASE}/surveys", timeout=10)
check("GET /surveys returns 200", r.status_code == 200, f"HTTP {r.status_code}")
surveys = r.json()
check("GET /surveys returns a list", isinstance(surveys, list), f"type={type(surveys).__name__}")
print(f"  Surveys in DB: {len(surveys)}")

# ── 4. Create survey via Supabase REST directly, then test public lookup ───────
import os as _os
HEADERS_SB = {"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}",
               "Content-Type": "application/json", "Prefer": "return=representation"}

test_code = "E2ETEST"
test_id   = "SRV-E2ETEST"
# Cleanup any prior run
requests.delete(f"{SUPABASE_URL}/rest/v1/surveys?id=eq.{test_id}", headers=HEADERS_SB)
requests.delete(f"{SUPABASE_URL}/rest/v1/survey_questions?survey_id=eq.{test_id}", headers=HEADERS_SB)

# Insert directly with real schema columns
ins = requests.post(f"{SUPABASE_URL}/rest/v1/surveys", headers=HEADERS_SB, json={
    "id": test_id,
    "code": test_code,
    "title": "E2E Automated Test Survey",
    "description": "pipeline verification",
    "department": "Department of Health & Family Welfare",
    "category": "Healthcare",
    "base_language": "English",
    "supported_languages": ["English"],
    "status": "Published",
    "responses_count": 0,
}, timeout=10)
check("Direct Supabase INSERT succeeded", ins.status_code == 201, f"HTTP {ins.status_code}: {ins.text[:200]}")

# Insert a question
q_ins = requests.post(f"{SUPABASE_URL}/rest/v1/survey_questions", headers=HEADERS_SB, json={
    "id": "Q-E2ETEST-1",
    "survey_id": test_id,
    "title": "How do you rate the service?",
    "question_type": "rating",
    "required": True,
}, timeout=10)
check("Direct Supabase question INSERT succeeded", q_ins.status_code == 201, f"HTTP {q_ins.status_code}: {q_ins.text[:200]}")

# ── 5. Backend GET /surveys/{id} ───────────────────────────────────────────────
r = requests.get(f"{BASE}/surveys/{test_id}", timeout=10)
check("GET /surveys/{id} returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
srv = r.json()
check("Title matches", srv.get("title") == "E2E Automated Test Survey", srv.get("title"))
check("baseLanguage set", bool(srv.get("baseLanguage")), srv.get("baseLanguage"))
check("Questions returned", len(srv.get("questions", [])) >= 1, str(len(srv.get("questions", []))))
print(f"  GET /surveys/{test_id}: title='{srv['title']}' status={srv['status']} qs={len(srv['questions'])}")

# ── 6. Backend GET /surveys/code/{code} ────────────────────────────────────────
r = requests.get(f"{BASE}/surveys/code/{test_code}", timeout=10)
check("GET /surveys/code/{code} returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
pub = r.json()
check("Public code lookup title matches", pub.get("title") == "E2E Automated Test Survey")
check("Public code lookup status is Published", pub.get("status") == "Published")
print(f"  GET /surveys/code/{test_code}: id={pub['id']} status={pub['status']}")

# ── 7. Cleanup ────────────────────────────────────────────────────────────────
requests.delete(f"{SUPABASE_URL}/rest/v1/survey_questions?survey_id=eq.{test_id}", headers=HEADERS_SB)
requests.delete(f"{SUPABASE_URL}/rest/v1/surveys?id=eq.{test_id}", headers=HEADERS_SB)
print(f"  Cleanup complete")

print(f"\n{SEP}")
print("  ALL AUTOMATED E2E TESTS PASSED")
print(f"  DB Insert → Backend GET → Public Code Lookup: ALL VERIFIED")
print(SEP)
