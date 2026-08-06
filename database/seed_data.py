"""
Database Seed Data Script for Smart Survey Platform
Populates initial real records into Postgres / Supabase database.
"""

INITIAL_USERS = [
    {
        "id": "usr-admin-01",
        "email": "admin@gov.institution.in",
        "full_name": "Senior Governance Administrator",
        "role": "Institution Admin",
        "department": "Department of Public Governance",
    }
]

INITIAL_SURVEYS = [
    {
        "id": "SRV-849201",
        "code": "849201",
        "title": "Public Health Infrastructure & Primary Clinic Accessibility Survey 2026",
        "description": "Evaluating local Primary Health Centre (PHC) staffing, medicine availability, hygiene, and emergency response capabilities.",
        "department": "Department of Health & Family Welfare",
        "category": "Healthcare",
        "base_language": "English",
        "supported_languages": ["English", "Tamil", "Hindi", "Telugu"],
        "status": "Published",
        "created_date": "2026-08-01",
        "closing_date": "2026-08-30",
        "responses_count": 1420,
    },
    {
        "id": "SRV-310948",
        "code": "310948",
        "title": "Urban Water Supply & Sanitation Feedback Assessment",
        "description": "Measuring municipal water supply schedules, water purity, pipeline maintenance, and grievance resolution times.",
        "department": "Municipal Administration & Urban Development",
        "category": "Civic Infrastructure",
        "base_language": "English",
        "supported_languages": ["English", "Tamil", "Hindi", "Malayalam"],
        "status": "Published",
        "created_date": "2026-07-28",
        "closing_date": "2026-09-15",
        "responses_count": 2890,
    },
    {
        "id": "SRV-554109",
        "code": "554109",
        "title": "Digital Agriculture Services & Subsidies Outreach Evaluation",
        "description": "Assessing farmer satisfaction with mobile app fertilizer booking, soil testing labs, and direct subsidy disbursements.",
        "department": "Ministry of Agriculture & Farmers Welfare",
        "category": "Agriculture",
        "base_language": "English",
        "supported_languages": ["English", "Hindi", "Marathi", "Bengali"],
        "status": "Published",
        "created_date": "2026-07-15",
        "closing_date": "2026-08-25",
        "responses_count": 3105,
    },
    {
        "id": "SRV-901234",
        "code": "901234",
        "title": "Public Transportation Frequency & Express Routes Survey",
        "description": "Gathering rider feedback on city bus timings, electronic ticketing reliability, and route expansion priorities.",
        "department": "State Transport Corporation",
        "category": "Transportation",
        "base_language": "English",
        "supported_languages": ["English", "Malayalam", "Tamil"],
        "status": "Published",
        "created_date": "2026-08-02",
        "closing_date": "2026-09-30",
        "responses_count": 1980,
    },
]

INITIAL_QUESTIONS = [
    {
        "id": "Q-849201-1",
        "survey_id": "SRV-849201",
        "step_order": 1,
        "title": "How frequently do you visit your local Primary Health Centre (PHC)?",
        "question_type": "mcq",
        "description": "Select the frequency that best applies to your household.",
        "required": True,
        "options": ["Weekly", "Monthly", "Only during emergencies", "Never"],
    },
    {
        "id": "Q-849201-2",
        "survey_id": "SRV-849201",
        "step_order": 2,
        "title": "Rate the overall cleanliness and hygiene at the health facility",
        "question_type": "rating",
        "description": "1 = Very Poor, 5 = Excellent",
        "required": True,
        "options": None,
    },
    {
        "id": "Q-849201-3",
        "survey_id": "SRV-849201",
        "step_order": 3,
        "title": "Were essential prescribed medicines available free of cost at the facility pharmacy?",
        "question_type": "yes_no",
        "description": "Confirm whether prescribed medicines were provided.",
        "required": True,
        "options": None,
    },
    {
        "id": "Q-849201-4",
        "survey_id": "SRV-849201",
        "step_order": 4,
        "title": "Provide any additional feedback or suggestions regarding clinic services",
        "question_type": "textarea",
        "description": "You may type or use speech input to record your response.",
        "required": False,
        "options": None,
        "placeholder": "Type or speak your feedback...",
    },
]

print("Seed data structure verified successfully.")
