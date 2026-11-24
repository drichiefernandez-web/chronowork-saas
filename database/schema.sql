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
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legal_name VARCHAR(255) NOT NULL,
    tax_id VARCHAR(50) NOT NULL UNIQUE, -- NIT / RUT / RFC
    country_code VARCHAR(3) DEFAULT 'COL', -- COL, MEX, CHL, etc.
    subscription_tier subscription_tier_enum DEFAULT 'pro',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Company Configuration (legal rules, night window, grace periods)
CREATE TABLE company_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    night_shift_start TIME DEFAULT '21:00:00', -- 9:00 PM (Configurable by legal jurisdiction)
    night_shift_end TIME DEFAULT '06:00:00',   -- 6:00 AM
    daily_regular_hours NUMERIC(4,2) DEFAULT 8.00,
    weekly_max_hours NUMERIC(4,2) DEFAULT 47.00, -- e.g. Colombia gradual work week reduction
    grace_period_entry_mins INT DEFAULT 10,
    grace_period_exit_mins INT DEFAULT 10,
    idle_threshold_seconds INT DEFAULT 300, -- 5 mins idle for workstation agent
    auto_approve_agent_score NUMERIC(5,2) DEFAULT 80.00, -- Trust score >= 80% approves remote OT
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_company_config UNIQUE(company_id)
);

-- Departments / Organizational Units
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50),
    parent_id UUID REFERENCES departments(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users (Linked to auth provider / Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    role user_role_enum DEFAULT 'employee',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Employee Profiles
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    document_id VARCHAR(50) NOT NULL, -- Cédula / DNI / Passport
    biometric_device_code VARCHAR(50), -- ID mapped in fingerprint clocks (e.g., ZKTeco Pin)
    first_name VARCHAR(120) NOT NULL,
    last_name VARCHAR(120) NOT NULL,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    position VARCHAR(150),
    is_remote BOOLEAN DEFAULT FALSE,
    hourly_rate NUMERIC(12,2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_company_employee_doc UNIQUE(company_id, document_id)
);

-- ============================================================================
-- 2. SHIFTS & SCHEDULES
-- ============================================================================

CREATE TABLE shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- e.g. "Turno Oficina Diurno 8am - 5pm"
    shift_type shift_type_enum DEFAULT 'fixed',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    break_duration_minutes INT DEFAULT 60,
    work_days INT[] DEFAULT '{1,2,3,4,5}', -- 1=Monday, 7=Sunday
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE employee_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    shift_id UUID NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. RAW BIOMETRIC PUNCHES & ATTENDANCE LOGS
-- ============================================================================

CREATE TABLE biometric_import_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    uploaded_by UUID REFERENCES users(id),
    file_name VARCHAR(255) NOT NULL,
    total_records INT DEFAULT 0,
    processed_records INT DEFAULT 0,
    error_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Raw punches imported from devices or Excel
CREATE TABLE raw_punches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES biometric_import_batches(id) ON DELETE SET NULL,
    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
    device_employee_code VARCHAR(50) NOT NULL,
    punch_timestamp TIMESTAMPTZ NOT NULL,
    punch_type VARCHAR(20) DEFAULT 'auto', -- 'in', 'out', 'break_out', 'break_in', 'auto'
    source punch_source_enum DEFAULT 'biometric_device',
    raw_payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Consolidated daily attendance record per employee
CREATE TABLE attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    work_date DATE NOT NULL,
    assigned_shift_id UUID REFERENCES shifts(id),
    first_punch_in TIMESTAMPTZ,
    last_punch_out TIMESTAMPTZ,
    total_worked_minutes INT DEFAULT 0,
    regular_minutes INT DEFAULT 0,
    tardiness_minutes INT DEFAULT 0,
    early_departure_minutes INT DEFAULT 0,
    overtime_day_minutes INT DEFAULT 0,     -- Horas extras diurnas (mins)
    overtime_night_minutes INT DEFAULT 0,   -- Horas extras nocturnas (mins)
    night_surcharge_minutes INT DEFAULT 0,  -- Recargo nocturno ordinario (mins)
    sunday_holiday_minutes INT DEFAULT 0,   -- Dominicales / Festivos (mins)
    is_remote_day BOOLEAN DEFAULT FALSE,
    has_anomaly BOOLEAN DEFAULT FALSE,
    anomaly_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_employee_work_date UNIQUE(employee_id, work_date)
);

-- ============================================================================
-- 4. WORKSTATION AGENT (TELETRABAJO & MONITOREO DE PRODUCTIVIDAD)
-- ============================================================================

CREATE TABLE workstation_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    device_hostname VARCHAR(150) NOT NULL,
    os_name VARCHAR(50) NOT NULL, -- Windows, macOS, Linux
    agent_version VARCHAR(20),
    last_heartbeat TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sessions recorded by the workstation agent (hourly or shift-level slices)
CREATE TABLE agent_activity_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL REFERENCES workstation_devices(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    session_start TIMESTAMPTZ NOT NULL,
    session_end TIMESTAMPTZ NOT NULL,
    active_seconds INT DEFAULT 0,
    idle_seconds INT DEFAULT 0,
    productive_seconds INT DEFAULT 0,
    unproductive_seconds INT DEFAULT 0,
    trust_score NUMERIC(5,2) DEFAULT 0.00, -- 0 to 100%
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Summarized application usage during a session (no keystrokes stored)
CREATE TABLE agent_app_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES agent_activity_sessions(id) ON DELETE CASCADE,
    app_name VARCHAR(150) NOT NULL, -- e.g. "EXCEL.EXE", "Chrome (CRM)", "Slack"
    window_title VARCHAR(255),
    category app_category_enum DEFAULT 'uncategorized',
    duration_seconds INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 5. OVERTIME VALIDATION & LIQUIDATION AUDIT
-- ============================================================================

CREATE TABLE overtime_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    attendance_record_id UUID REFERENCES attendance_records(id) ON DELETE SET NULL,
    request_date DATE NOT NULL,
    claimed_ot_minutes INT NOT NULL,
    calculated_ot_minutes INT NOT NULL,
    agent_trust_score NUMERIC(5,2), -- Populated if remote
    status overtime_status_enum DEFAULT 'pending_validation',
    justification TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pre-liquidation Batch ready for Payroll Export (Siigo, ERP)
CREATE TABLE payroll_liquidation_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    run_by UUID REFERENCES users(id),
    total_employees INT DEFAULT 0,
    total_regular_hours NUMERIC(10,2) DEFAULT 0.00,
    total_ot_day_hours NUMERIC(10,2) DEFAULT 0.00,
    total_ot_night_hours NUMERIC(10,2) DEFAULT 0.00,
    total_night_surcharge_hours NUMERIC(10,2) DEFAULT 0.00,
    total_sunday_hours NUMERIC(10,2) DEFAULT 0.00,
    exported_to_payroll_at TIMESTAMPTZ,
    payroll_export_format VARCHAR(50) DEFAULT 'excel_siigo',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 6. INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX idx_raw_punches_lookup ON raw_punches(company_id, device_employee_code, punch_timestamp);
CREATE INDEX idx_attendance_records_emp_date ON attendance_records(employee_id, work_date);
CREATE INDEX idx_agent_activity_device ON agent_activity_sessions(device_id, session_start);
CREATE INDEX idx_overtime_requests_status ON overtime_requests(company_id, status);

-- ============================================================================
-- 7. ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE overtime_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_activity_sessions ENABLE ROW LEVEL SECURITY;

-- Base Tenant Policy: Users can only see data from their own company
CREATE POLICY tenant_isolation_policy ON employees
    FOR ALL
    USING (company_id = (current_setting('app.current_company_id', true))::uuid);

CREATE POLICY tenant_isolation_attendance ON attendance_records
    FOR ALL
    USING (company_id = (current_setting('app.current_company_id', true))::uuid);

-- ============================================================================
-- 8. INBOUND LEAD CAPTURE & DEMO BOOKINGS (LANDING PAGE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS demo_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_code VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    work_email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    employee_count INT NOT NULL,
    tier VARCHAR(30) DEFAULT 'Mid-Market', -- Enterprise, Mid-Market, Growth
    biometric_brand VARCHAR(100) DEFAULT 'ZKTeco',
    preferred_slot VARCHAR(150) NOT NULL,
    primary_challenge TEXT,
    source_url VARCHAR(255) DEFAULT '/',
    webhook_status VARCHAR(30) DEFAULT 'pending', -- pending, dispatched, failed
    webhook_response_code INT,
    status VARCHAR(50) DEFAULT 'confirmed', -- confirmed, rescheduled, attended, no_show
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_demo_bookings_email ON demo_bookings(work_email);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_created_at ON demo_bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_tier ON demo_bookings(tier);

ALTER TABLE demo_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public anonymous demo booking creation" ON demo_bookings
    FOR INSERT
    TO public
    WITH CHECK (true);

CREATE POLICY "Admins can view demo bookings" ON demo_bookings
    FOR SELECT
    TO authenticated
    USING (true);
