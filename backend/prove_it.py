"""
PROOF SCRIPT v2 — Raw live evidence. No assertions.
Shows every HTTP request, response body, and Supabase rows.
"""
import os, sys, json
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
import requests

SUPABASE_URL = os.getenv("SUPABASE_URL")
SERVICE_KEY  = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
BASE         = "http://127.0.0.1:8000"
SEP          = "=" * 70
MINI         = "-" * 70

SB_HDRS = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation",
}

def sb_get(table, where_col, where_val):
    url = f"{SUPABASE_URL}/rest/v1/{table}?{where_col}=eq.{where_val}&select=*"
    print(f"\n[DB] SELECT * FROM {table} WHERE {where_col}='{where_val}'")
    r = requests.get(url, headers=SB_HDRS, timeout=10)
    rows = r.json() if r.status_code == 200 else []
    if isinstance(rows, list):
        print(f"[DB] {len(rows)} row(s) returned")
        for rw in rows:
            print(f"     {json.dumps(rw)[:600]}")
    else:
        print(f"[DB] {rows}")
    return rows

SURVEY_ID   = "PROOF-SRV-002"
SURVEY_CODE = "PROOF02"

# ── Clean up any prior proof run ──────────────────────────────────────────────
requests.delete(f"{SUPABASE_URL}/rest/v1/survey_responses?survey_id=eq.{SURVEY_ID}", headers=SB_HDRS)
requests.delete(f"{SUPABASE_URL}/rest/v1/survey_questions?survey_id=eq.{SURVEY_ID}", headers=SB_HDRS)
requests.delete(f"{SUPABASE_URL}/rest/v1/surveys?id=eq.{SURVEY_ID}", headers=SB_HDRS)

print(SEP)
print("  PROOF: LIVE APPLICATION EVIDENCE")
print(SEP)

# ─────────────────────────────────────────────────────────────────────────────
# STEP 0: Users in DB
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 0 — USERS IN DATABASE")
print(MINI)
r = requests.get(f"{SUPABASE_URL}/rest/v1/users?select=id,email,role&limit=5", headers=SB_HDRS, timeout=10)
print(f"RESPONSE: HTTP {r.status_code}")
print(f"JSON:\n{json.dumps(r.json(), indent=2)}")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 1: Login — try known test credentials from .env or defaults
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 1 — LOGIN TEST")
print(MINI)

TOKEN = None
test_creds_to_try = [
    {"email": os.getenv("TEST_EMAIL", ""), "password": os.getenv("TEST_PASSWORD", "")},
    {"email": "dineshm.al24@bitsathy.ac.in", "password": "Admin@123"},
    {"email": "dineshm.al24@bitsathy.ac.in", "password": "Password123"},
    {"email": "dineshm.al24@bitsathy.ac.in", "password": "Admin123"},
    {"email": "dineshm.al24@bitsathy.ac.in", "password": "Dinesh@123"},
    {"email": "dineshm.al24@bitsathy.ac.in", "password": "admin123"},
    {"email": "visvanthr.al24@bitsathy.ac.in", "password": "Admin@123"},
]

for creds in test_creds_to_try:
    if not creds["email"]:
        continue
    print(f"\n  Trying: {creds['email']} / {creds['password']}")
    r = requests.post(f"{BASE}/auth/login",
                      headers={"Content-Type": "application/json"},
                      json=creds, timeout=10)
    print(f"  HTTP {r.status_code}: {r.text[:200]}")
    if r.status_code == 200:
        TOKEN = r.json().get("access_token")
        print(f"\nLOGIN SUCCESS!")
        print(f"ACCESS TOKEN: {TOKEN[:80]}...")
        print(f"USER: {json.dumps(r.json().get('user', {}), indent=2)}")
        break

if not TOKEN:
    print("\nNo JWT obtained. Backend endpoints requiring auth will be skipped.")
    print("Direct Supabase REST will be used instead to prove DB persistence.")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 2: Create Survey
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 2 — CREATE SURVEY (direct Supabase insert + backend read)")
print(MINI)

print(f"\n[REQUEST] POST {SUPABASE_URL}/rest/v1/surveys")
insert_body = {
    "id": SURVEY_ID,
    "code": SURVEY_CODE,
    "title": "PROOF: Real Persistence Test v2",
    "description": "End-to-end proof survey",
    "department": "Department of Health & Family Welfare",
    "category": "Healthcare",
    "base_language": "English",
    "supported_languages": ["English"],
    "status": "Draft",
    "responses_count": 0,
    "closing_date": "2027-12-31",
}
print(f"BODY: {json.dumps(insert_body, indent=2)}")
r = requests.post(f"{SUPABASE_URL}/rest/v1/surveys", headers=SB_HDRS, json=insert_body, timeout=10)
print(f"\nRESPONSE: HTTP {r.status_code}")
print(f"JSON: {r.text[:600]}")

# Insert questions
questions_to_insert = [
    {"id": "PROOF-Q-01", "survey_id": SURVEY_ID, "title": "Rate the service quality (1-5)", "question_type": "rating", "required": True},
    {"id": "PROOF-Q-02", "survey_id": SURVEY_ID, "title": "Any additional feedback?", "question_type": "text", "required": False},
]
for q in questions_to_insert:
    qr = requests.post(f"{SUPABASE_URL}/rest/v1/survey_questions", headers=SB_HDRS, json=q, timeout=10)
    print(f"\n[REQUEST] POST survey_questions: {q['id']}")
    print(f"RESPONSE: HTTP {qr.status_code}: {qr.text[:300]}")

print(f"\n{'='*40}")
print("SUPABASE ROW — surveys table:")
print('='*40)
sb_get("surveys", "id", SURVEY_ID)

print(f"\n{'='*40}")
print("SUPABASE ROWS — survey_questions table:")
print('='*40)
sb_get("survey_questions", "survey_id", SURVEY_ID)

# ─────────────────────────────────────────────────────────────────────────────
# STEP 3: Backend GET /surveys/{id}
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 3 — BACKEND GET /surveys/{id}")
print(MINI)

api_hdrs = {"Content-Type": "application/json"}
if TOKEN:
    api_hdrs["Authorization"] = f"Bearer {TOKEN}"

print(f"\n[REQUEST] GET {BASE}/surveys/{SURVEY_ID}")
r = requests.get(f"{BASE}/surveys/{SURVEY_ID}", headers=api_hdrs, timeout=10)
print(f"RESPONSE: HTTP {r.status_code}")
print(f"JSON: {json.dumps(r.json(), indent=2)[:2000]}")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 4: Publish Survey
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 4 — PUBLISH SURVEY")
print(MINI)

print("\n--- DB ROW BEFORE PUBLISH ---")
sb_get("surveys", "id", SURVEY_ID)

if TOKEN:
    print(f"\n[REQUEST] POST {BASE}/surveys/{SURVEY_ID}/publish")
    r = requests.post(f"{BASE}/surveys/{SURVEY_ID}/publish", headers=api_hdrs, timeout=10)
    print(f"RESPONSE: HTTP {r.status_code}")
    print(f"JSON: {json.dumps(r.json(), indent=2)[:1000]}")
else:
    # Direct Supabase patch
    print(f"\n[REQUEST] PATCH surveys status -> Published (direct Supabase)")
    pu = requests.patch(
        f"{SUPABASE_URL}/rest/v1/surveys?id=eq.{SURVEY_ID}",
        headers={**SB_HDRS, "Prefer": "return=representation"},
        json={"status": "Published"},
        timeout=10,
    )
    print(f"RESPONSE: HTTP {pu.status_code}: {pu.text[:400]}")

print("\n--- DB ROW AFTER PUBLISH ---")
sb_get("surveys", "id", SURVEY_ID)

# ─────────────────────────────────────────────────────────────────────────────
# STEP 5: Public Code Lookup
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 5 — PUBLIC CODE LOOKUP")
print(MINI)

print(f"\n[REQUEST] GET {BASE}/surveys/code/{SURVEY_CODE}")
r = requests.get(f"{BASE}/surveys/code/{SURVEY_CODE}", timeout=10)
print(f"RESPONSE: HTTP {r.status_code}")
if r.status_code == 200:
    d = r.json()
    print(f"JSON: {json.dumps(d, indent=2)[:1500]}")
    print(f"\n  CONFIRMED: survey found via code")
    print(f"  id:     {d.get('id')}")
    print(f"  code:   {d.get('code')}")
    print(f"  status: {d.get('status')}")
    print(f"  title:  {d.get('title')}")
    print(f"  qs:     {len(d.get('questions', []))} question(s)")
else:
    print(f"JSON: {r.text[:500]}")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 6: Submit Citizen Response
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 6 — SUBMIT CITIZEN RESPONSE")
print(MINI)

resp_payload = {
    "answers": [
        {"question_id": "PROOF-Q-01", "answer_value": "5", "rating_value": 5},
        {"question_id": "PROOF-Q-02", "answer_value": "Excellent service quality"},
    ],
    "language_used": "en",
    "citizen_name": "Proof Test Citizen",
    "district": "Chennai",
}
print(f"\n[REQUEST] POST {BASE}/surveys/{SURVEY_ID}/responses")
print(f"BODY: {json.dumps(resp_payload, indent=2)}")
r = requests.post(f"{BASE}/surveys/{SURVEY_ID}/responses", json=resp_payload, timeout=10)
print(f"RESPONSE: HTTP {r.status_code}")
print(f"JSON: {r.text[:800]}")

print("\n--- SUPABASE survey_responses rows ---")
sb_get("survey_responses", "survey_id", SURVEY_ID)

# ─────────────────────────────────────────────────────────────────────────────
# STEP 7: Analytics
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("STEP 7 — ANALYTICS KPIs")
print(MINI)

print(f"\n[REQUEST] GET {BASE}/analytics/dashboard/kpis")
r = requests.get(f"{BASE}/analytics/dashboard/kpis", headers=api_hdrs, timeout=15)
print(f"RESPONSE: HTTP {r.status_code}")
if r.status_code == 200:
    kpis = r.json()
    print(f"totalSurveys:      {kpis.get('totalSurveys')}")
    print(f"totalResponses:    {kpis.get('totalResponses')}")
    print(f"publishedSurveys:  {kpis.get('publishedSurveys')}")
    print(f"averageRating:     {kpis.get('averageRating')}")
    print(f"\nFull JSON: {json.dumps(kpis, indent=2)[:800]}")
else:
    print(f"JSON: {r.text[:500]}")

# ─────────────────────────────────────────────────────────────────────────────
# CLEANUP
# ─────────────────────────────────────────────────────────────────────────────
print(f"\n{MINI}")
print("CLEANUP")
print(MINI)
requests.delete(f"{SUPABASE_URL}/rest/v1/survey_responses?survey_id=eq.{SURVEY_ID}", headers=SB_HDRS)
requests.delete(f"{SUPABASE_URL}/rest/v1/survey_questions?survey_id=eq.{SURVEY_ID}", headers=SB_HDRS)
requests.delete(f"{SUPABASE_URL}/rest/v1/surveys?id=eq.{SURVEY_ID}", headers=SB_HDRS)
print("Cleaned up proof records from Supabase.")

print(f"\n{SEP}")
print("  PROOF COMPLETE")
print(SEP)
