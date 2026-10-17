-- ============================================================================
-- ChronoWork SaaS - Master Database Schema (PostgreSQL / Supabase)
-- Multi-tenant architecture with Row-Level Security (RLS)
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TENANCY & AUTHENTICATION
-- ============================================================================

CREATE TYPE subscription_tier_enum AS ENUM ('starter', 'pro', 'enterprise');
CREATE TYPE user_role_enum AS ENUM ('super_admin', 'company_admin', 'hr_manager', 'team_leader', 'employee');
CREATE TYPE punch_source_enum AS ENUM ('biometric_device', 'excel_import', 'workstation_agent', 'mobile_gps', 'manual_adjustment');
CREATE TYPE shift_type_enum AS ENUM ('fixed', 'flexible', 'rotative');
CREATE TYPE overtime_status_enum AS ENUM ('pending_validation', 'requires_justification', 'approved', 'rejected', 'paid');
CREATE TYPE app_category_enum AS ENUM ('productive', 'neutral', 'unproductive', 'uncategorized');

-- Companies (Tenants)
CREATE TABLE companies (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    legal_name VARCHAR(255) NOT NULL,\n    tax_id VARCHAR(50) NOT NULL UNIQUE, -- NIT / RUT / RFC\n    country_code VARCHAR(3) DEFAULT 'COL', -- COL, MEX, CHL, etc.\n    subscription_tier subscription_tier_enum DEFAULT 'pro',\n    is_active BOOLEAN DEFAULT TRUE,\n    created_at TIMESTAMPTZ DEFAULT NOW(),\n    updated_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Company Configuration (legal rules, night window, grace periods)
CREATE TABLE company_configs (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    night_shift_start TIME DEFAULT '21:00:00', -- 9:00 PM (Configurable by legal jurisdiction)\n    night_shift_end TIME DEFAULT '06:00:00',   -- 6:00 AM\n    daily_regular_hours NUMERIC(4,2) DEFAULT 8.00,\n    weekly_max_hours NUMERIC(4,2) DEFAULT 47.00, -- e.g. Colombia gradual work week reduction\n    grace_period_entry_mins INT DEFAULT 10,\n    grace_period_exit_mins INT DEFAULT 10,\n    idle_threshold_seconds INT DEFAULT 300, -- 5 mins idle for workstation agent\n    auto_approve_agent_score NUMERIC(5,2) DEFAULT 80.00, -- Trust score >= 80% approves remote OT\n    created_at TIMESTAMPTZ DEFAULT NOW(),\n    updated_at TIMESTAMPTZ DEFAULT NOW(),\n    CONSTRAINT uq_company_config UNIQUE(company_id)\n);

-- Departments / Organizational Units
CREATE TABLE departments (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    name VARCHAR(150) NOT NULL,\n    code VARCHAR(50),\n    parent_id UUID REFERENCES departments(id),\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Users (Linked to auth provider / Supabase auth.users)
CREATE TABLE users (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    email VARCHAR(255) NOT NULL UNIQUE,\n    full_name VARCHAR(255) NOT NULL,\n    role user_role_enum DEFAULT 'employee',\n    is_active BOOLEAN DEFAULT TRUE,\n    created_at TIMESTAMPTZ DEFAULT NOW(),\n    updated_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Employee Profiles
CREATE TABLE employees (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    user_id UUID REFERENCES users(id) ON DELETE SET NULL,\n    document_id VARCHAR(50) NOT NULL, -- Cédula / DNI / Passport\n    biometric_device_code VARCHAR(50), -- ID mapped in fingerprint clocks (e.g., ZKTeco Pin)\n    first_name VARCHAR(120) NOT NULL,\n    last_name VARCHAR(120) NOT NULL,\n    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,\n    position VARCHAR(150),\n    is_remote BOOLEAN DEFAULT FALSE,\n    hourly_rate NUMERIC(12,2) DEFAULT 0.00,\n    created_at TIMESTAMPTZ DEFAULT NOW(),\n    updated_at TIMESTAMPTZ DEFAULT NOW(),\n    CONSTRAINT uq_company_employee_doc UNIQUE(company_id, document_id)\n);

-- ============================================================================
-- 2. SHIFTS & SCHEDULES
-- ============================================================================

CREATE TABLE shifts (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    name VARCHAR(100) NOT NULL, -- e.g. \"Turno Oficina Diurno 8am - 5pm\"\n    shift_type shift_type_enum DEFAULT 'fixed',\n    start_time TIME NOT NULL,\n    end_time TIME NOT NULL,\n    break_duration_minutes INT DEFAULT 60,\n    work_days INT[] DEFAULT '{1,2,3,4,5}', -- 1=Monday, 7=Sunday\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

CREATE TABLE employee_shifts (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,\n    shift_id UUID NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,\n    start_date DATE NOT NULL,\n    end_date DATE,\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- ============================================================================
-- 3. RAW BIOMETRIC PUNCHES & ATTENDANCE LOGS
-- ============================================================================

CREATE TABLE biometric_import_batches (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    uploaded_by UUID REFERENCES users(id),\n    file_name VARCHAR(255) NOT NULL,\n    total_records INT DEFAULT 0,\n    processed_records INT DEFAULT 0,\n    error_count INT DEFAULT 0,\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Raw punches imported from devices or Excel
CREATE TABLE raw_punches (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    batch_id UUID REFERENCES biometric_import_batches(id) ON DELETE SET NULL,\n    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,\n    device_employee_code VARCHAR(50) NOT NULL,\n    punch_timestamp TIMESTAMPTZ NOT NULL,\n    punch_type VARCHAR(20) DEFAULT 'auto', -- 'in', 'out', 'break_out', 'break_in', 'auto'\n    source punch_source_enum DEFAULT 'biometric_device',\n    raw_payload JSONB,\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Consolidated daily attendance record per employee
CREATE TABLE attendance_records (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,\n    work_date DATE NOT NULL,\n    assigned_shift_id UUID REFERENCES shifts(id),\n    first_punch_in TIMESTAMPTZ,\n    last_punch_out TIMESTAMPTZ,\n    total_worked_minutes INT DEFAULT 0,\n    regular_minutes INT DEFAULT 0,\n    tardiness_minutes INT DEFAULT 0,\n    early_departure_minutes INT DEFAULT 0,\n    overtime_day_minutes INT DEFAULT 0,     -- Horas extras diurnas (mins)\n    overtime_night_minutes INT DEFAULT 0,   -- Horas extras nocturnas (mins)\n    night_surcharge_minutes INT DEFAULT 0,  -- Recargo nocturno ordinario (mins)\n    sunday_holiday_minutes INT DEFAULT 0,   -- Dominicales / Festivos (mins)\n    is_remote_day BOOLEAN DEFAULT FALSE,\n    has_anomaly BOOLEAN DEFAULT FALSE,\n    anomaly_reason TEXT,\n    created_at TIMESTAMPTZ DEFAULT NOW(),\n    updated_at TIMESTAMPTZ DEFAULT NOW(),\n    CONSTRAINT uq_employee_work_date UNIQUE(employee_id, work_date)\n);

-- ============================================================================
-- 4. WORKSTATION AGENT (TELETRABAJO & MONITOREO DE PRODUCTIVIDAD)
-- ============================================================================

CREATE TABLE workstation_devices (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,\n    device_hostname VARCHAR(150) NOT NULL,\n    os_name VARCHAR(50) NOT NULL, -- Windows, macOS, Linux\n    agent_version VARCHAR(20),\n    last_heartbeat TIMESTAMPTZ,\n    is_active BOOLEAN DEFAULT TRUE,\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Sessions recorded by the workstation agent (hourly or shift-level slices)
CREATE TABLE agent_activity_sessions (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    device_id UUID NOT NULL REFERENCES workstation_devices(id) ON DELETE CASCADE,\n    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,\n    session_start TIMESTAMPTZ NOT NULL,\n    session_end TIMESTAMPTZ NOT NULL,\n    active_seconds INT DEFAULT 0,\n    idle_seconds INT DEFAULT 0,\n    productive_seconds INT DEFAULT 0,\n    unproductive_seconds INT DEFAULT 0,\n    trust_score NUMERIC(5,2) DEFAULT 0.00, -- 0 to 100%\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Summarized application usage during a session (no keystrokes stored)
CREATE TABLE agent_app_logs (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    session_id UUID NOT NULL REFERENCES agent_activity_sessions(id) ON DELETE CASCADE,\n    app_name VARCHAR(150) NOT NULL, -- e.g. \"EXCEL.EXE\", \"Chrome (CRM)\", \"Slack\"\n    window_title VARCHAR(255),\n    category app_category_enum DEFAULT 'uncategorized',\n    duration_seconds INT NOT NULL DEFAULT 0,\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- ============================================================================
-- 5. OVERTIME VALIDATION & LIQUIDATION AUDIT
-- ============================================================================

CREATE TABLE overtime_requests (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,\n    attendance_record_id UUID REFERENCES attendance_records(id) ON DELETE SET NULL,\n    request_date DATE NOT NULL,\n    claimed_ot_minutes INT NOT NULL,\n    calculated_ot_minutes INT NOT NULL,\n    agent_trust_score NUMERIC(5,2), -- Populated if remote\n    status overtime_status_enum DEFAULT 'pending_validation',\n    justification TEXT,\n    reviewed_by UUID REFERENCES users(id),\n    reviewed_at TIMESTAMPTZ,\n    rejection_reason TEXT,\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- Pre-liquidation Batch ready for Payroll Export (Siigo, ERP)
CREATE TABLE payroll_liquidation_runs (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,\n    period_start DATE NOT NULL,\n    period_end DATE NOT NULL,\n    run_by UUID REFERENCES users(id),\n    total_employees INT DEFAULT 0,\n    total_regular_hours NUMERIC(10,2) DEFAULT 0.00,\n    total_ot_day_hours NUMERIC(10,2) DEFAULT 0.00,\n    total_ot_night_hours NUMERIC(10,2) DEFAULT 0.00,\n    total_night_surcharge_hours NUMERIC(10,2) DEFAULT 0.00,\n    total_sunday_hours NUMERIC(10,2) DEFAULT 0.00,\n    exported_to_payroll_at TIMESTAMPTZ,\n    payroll_export_format VARCHAR(50) DEFAULT 'excel_siigo',\n    created_at TIMESTAMPTZ DEFAULT NOW()\n);

-- ============================================================================
-- 6. INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX idx_raw_punches_lookup ON raw_punches(company_id, device_employee_code, punch_timestamp);\nCREATE INDEX idx_attendance_records_emp_date ON attendance_records(employee_id, work_date);\nCREATE INDEX idx_agent_activity_device ON agent_activity_sessions(device_id, session_start);\nCREATE INDEX idx_overtime_requests_status ON overtime_requests(company_id, status);\n\n-- ============================================================================\n-- 7. ROW-LEVEL SECURITY (RLS) POLICIES\n-- ============================================================================\n\nALTER TABLE companies ENABLE ROW LEVEL SECURITY;\nALTER TABLE users ENABLE ROW LEVEL SECURITY;\nALTER TABLE employees ENABLE ROW LEVEL SECURITY;\nALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;\nALTER TABLE overtime_requests ENABLE ROW LEVEL SECURITY;\nALTER TABLE agent_activity_sessions ENABLE ROW LEVEL SECURITY;\n\n-- Base Tenant Policy: Users can only see data from their own company\nCREATE POLICY tenant_isolation_policy ON employees\n    FOR ALL\n    USING (company_id = (current_setting('app.current_company_id', true))::uuid);\n\nCREATE POLICY tenant_isolation_attendance ON attendance_records\n    FOR ALL\n    USING (company_id = (current_setting('app.current_company_id', true))::uuid);\n