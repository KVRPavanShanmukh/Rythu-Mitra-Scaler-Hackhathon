-- =============================================================================
-- Rythu Mitra: Add 4-Digit PIN Authentication Columns to Farmers Table
-- Migration: 20261130000001_add_pin_auth.sql
-- =============================================================================

ALTER TABLE farmers
  ADD COLUMN IF NOT EXISTS pin_hash JSONB DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS auth_method VARCHAR(20) DEFAULT 'security_question',
  ADD COLUMN IF NOT EXISTS pin_updated_at TIMESTAMPTZ DEFAULT NULL;
