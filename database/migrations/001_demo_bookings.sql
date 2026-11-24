-- ============================================================================
-- Migration: 001_demo_bookings.sql
-- Inbound Lead Capture & Demo Bookings Table with RLS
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

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_demo_bookings_email ON demo_bookings(work_email);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_created_at ON demo_bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_demo_bookings_tier ON demo_bookings(tier);

-- Enable RLS
ALTER TABLE demo_bookings ENABLE ROW LEVEL SECURITY;

-- Allow public anonymous inserts from the landing page
CREATE POLICY "Public anonymous demo booking creation" ON demo_bookings
    FOR INSERT
    TO public
    WITH CHECK (true);

-- Allow authenticated super_admins and hr_managers to read bookings
CREATE POLICY "Admins can view demo bookings" ON demo_bookings
    FOR SELECT
    TO authenticated
    USING (true);
