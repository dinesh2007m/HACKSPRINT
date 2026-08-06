-- ==============================================================================
-- AI-Powered Multilingual Smart Survey Platform - Complete Production Database Schema
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Users / Administrative Accounts Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(100) DEFAULT 'Institution Admin',
    department VARCHAR(255) DEFAULT 'Department of Public Governance',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Surveys Table
CREATE TABLE IF NOT EXISTS surveys (
    id VARCHAR(64) PRIMARY KEY,
    code VARCHAR(16) UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    department VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    base_language VARCHAR(50) DEFAULT 'English',
    supported_languages TEXT[] DEFAULT ARRAY['English'],
    status VARCHAR(50) DEFAULT 'Draft', -- Draft, Published, Closed, Archived
    created_by VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    created_date DATE DEFAULT CURRENT_DATE,
    closing_date DATE,
    responses_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Survey Questions Table
CREATE TABLE IF NOT EXISTS survey_questions (
    id VARCHAR(64) PRIMARY KEY,
    survey_id VARCHAR(64) NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
    step_order INT NOT NULL DEFAULT 1,
    title TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL, -- mcq, text, textarea, rating, yes_no, checkbox, dropdown, date, time, number, email, phone, file
    description TEXT,
    required BOOLEAN DEFAULT true,
    options JSONB, -- Array of option objects with id, label, value
    placeholder TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Survey Responses Table
CREATE TABLE IF NOT EXISTS survey_responses (
    id VARCHAR(64) PRIMARY KEY,
    survey_id VARCHAR(64) NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
    reference_id VARCHAR(64) UNIQUE NOT NULL,
    language VARCHAR(50) DEFAULT 'English',
    district VARCHAR(100) DEFAULT 'District 1',
    citizen_name VARCHAR(255) DEFAULT 'Anonymous Citizen',
    citizen_email VARCHAR(255),
    citizen_phone VARCHAR(50),
    status VARCHAR(50) DEFAULT 'Submitted',
    answers JSONB NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Draft Responses Table
CREATE TABLE IF NOT EXISTS draft_responses (
    id VARCHAR(64) PRIMARY KEY,
    survey_id VARCHAR(64) NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
    citizen_id VARCHAR(100) DEFAULT 'citizen-anon',
    draft_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Response Attachments Table
CREATE TABLE IF NOT EXISTS response_attachments (
    id VARCHAR(64) PRIMARY KEY,
    response_id VARCHAR(64) REFERENCES survey_responses(id) ON DELETE CASCADE,
    question_id VARCHAR(64) NOT NULL,
    filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT DEFAULT 0,
    storage_path TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. AI Translations Cache Table
CREATE TABLE IF NOT EXISTS translations (
    hash_key VARCHAR(64) PRIMARY KEY,
    source_text TEXT NOT NULL,
    translated_text TEXT NOT NULL,
    source_lang VARCHAR(50) DEFAULT 'English',
    target_lang VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. AI Sentiment Analysis Table
CREATE TABLE IF NOT EXISTS sentiment_results (
    id VARCHAR(64) PRIMARY KEY,
    text TEXT NOT NULL,
    sentiment VARCHAR(50) NOT NULL, -- positive, neutral, negative
    score NUMERIC(3,2) NOT NULL,
    keywords TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. AI Background Jobs Table
CREATE TABLE IF NOT EXISTS ai_jobs (
    job_id VARCHAR(64) PRIMARY KEY,
    task_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'Queued', -- Queued, Running, Completed, Failed
    result JSONB,
    error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Report History Table
CREATE TABLE IF NOT EXISTS report_history (
    id VARCHAR(64) PRIMARY KEY,
    survey_id VARCHAR(64) NOT NULL,
    title TEXT NOT NULL,
    format VARCHAR(20) NOT NULL, -- PDF, DOCX, CSV, XLSX
    file_url TEXT,
    size VARCHAR(50) DEFAULT '1.2 MB',
    status VARCHAR(50) DEFAULT 'Completed',
    generated_by VARCHAR(255) DEFAULT 'System Admin',
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    survey_id VARCHAR(64),
    user_id VARCHAR(64),
    details TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Query Optimization
CREATE INDEX IF NOT EXISTS idx_surveys_code ON surveys(code);
CREATE INDEX IF NOT EXISTS idx_surveys_status ON surveys(status);
CREATE INDEX IF NOT EXISTS idx_questions_survey_id ON survey_questions(survey_id);
CREATE INDEX IF NOT EXISTS idx_responses_survey_id ON survey_responses(survey_id);
CREATE INDEX IF NOT EXISTS idx_responses_submitted_at ON survey_responses(submitted_at);
CREATE INDEX IF NOT EXISTS idx_translations_hash ON translations(hash_key);
