"""
End-to-end live verification against the running backend at http://127.0.0.1:8000

Tests the complete pipeline:
  1. Login → get JWT
  2. POST /surveys  → survey created AND exists in Supabase
  3. POST /surveys/{id}/publish  → status updated in Supabase
  4. GET  /surveys/code/{code}   → public lookup works
  5. Clean up

Run: backend/venv/Scripts/python backend/test_e2e_live.py
"""
import os
import sys
import json
import requests

BASE = "http://127.0.0.1:8000"
SEP = "=" * 60

def hdr(token=None):
    h = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        h["Authorization"] = f"Bearer {token}"
    return h

def ok(label, cond, detail=""):
    mark = "[+]" if cond else "[-]"
    print(f"{mark} {label}" + (f": {detail}" if detail else ""))
    if not cond:
        print(f"    *** FAILURE — stopping test run")
        sys.exit(1)
    return True


print(SEP)
print(" LIVE END-TO-END VERIFICATION")
print(SEP)

# ── Step 1: Login ─────────────────────────────────────────────────────────────
print("\n[STEP 1] Login")
login_r = requests.post(f"{BASE}/auth/login", headers=hdr(), json={
    "email": input("Enter admin email: ").strip(),
    "password": input("Enter password: ").strip(),
})
ok("Login HTTP 200", login_r.status_code == 200, login_r.text[:200])
token = login_r.json().get("access_token")
ok("JWT token received", bool(token))
print(f"  Token: {token[:40]}...")

# ── Step 2: Create Survey ─────────────────────────────────────────────────────
print("\n[STEP 2] POST /surveys — create survey")
create_r = requests.post(f"{BASE}/surveys", headers=hdr(token), json={
    "title": "E2E Live Verification Survey",
    "description": "Automated end-to-end test",
    "department": "Department of Health & Family Welfare",
    "category": "Healthcare",
    "baseLanguage": "English",
    "supportedLanguages": ["English"],
    "closingDate": "2027-12-31",
    "questions": [
        {
            "title": "Rate the service quality",
            "type": "rating",
            "required": True,
        },
        {
            "title": "Any additional feedback?",
            "type": "text",
            "required": False,
        },
    ],
})
ok("Create survey HTTP 201", create_r.status_code == 201, create_r.text[:300])
survey = create_r.json()
survey_id = survey.get("id")
survey_code = survey.get("code")
ok("Survey ID returned", bool(survey_id), survey_id)
ok("Survey code returned", bool(survey_code), survey_code)
ok("Questions count >= 2", len(survey.get("questions", [])) >= 2, str(len(survey.get("questions", []))))
print(f"  Created: id={survey_id}  code={survey_code}")

# ── Step 3: Verify survey exists in DB via GET ─────────────────────────────────
print("\n[STEP 3] GET /surveys/{id} — verify DB row exists")
get_r = requests.get(f"{BASE}/surveys/{survey_id}", headers=hdr(token))
ok("GET survey HTTP 200", get_r.status_code == 200, get_r.text[:200])
got = get_r.json()
ok("Title matches", got.get("title") == "E2E Live Verification Survey")
ok("Status is Draft", got.get("status") == "Draft", got.get("status"))
print(f"  Confirmed row in Supabase: id={got['id']} status={got['status']}")

# ── Step 4: Publish Survey ─────────────────────────────────────────────────────
print("\n[STEP 4] POST /surveys/{id}/publish — publish survey")
pub_r = requests.post(f"{BASE}/surveys/{survey_id}/publish", headers=hdr(token))
ok("Publish HTTP 200", pub_r.status_code == 200, pub_r.text[:300])
pub = pub_r.json()
ok("Status is Published", pub.get("status") == "Published", pub.get("status"))
print(f"  Survey published: status={pub['status']}")

# ── Step 5: Public code lookup ─────────────────────────────────────────────────
print("\n[STEP 5] GET /surveys/code/{code} — public citizen lookup")
code_r = requests.get(f"{BASE}/surveys/code/{survey_code}")
ok("Code lookup HTTP 200", code_r.status_code == 200, code_r.text[:300])
public = code_r.json()
ok("Public survey title matches", public.get("title") == "E2E Live Verification Survey")
ok("Public survey status Published", public.get("status") == "Published")
print(f"  Public lookup: id={public['id']} code={public.get('code')} status={public['status']}")

# ── Step 6: Cleanup ────────────────────────────────────────────────────────────
print("\n[STEP 6] DELETE /surveys/{id} — cleanup")
del_r = requests.delete(f"{BASE}/surveys/{survey_id}", headers=hdr(token))
ok("Delete HTTP 200", del_r.status_code == 200, del_r.text[:100])

print(f"\n{SEP}")
print("  ALL E2E LIVE TESTS PASSED")
print(f"  Survey create → persist → publish → public code lookup: VERIFIED")
print(SEP)
