-- =============================================================================
-- Rythu Mitra: Supabase PostgreSQL Initial Schema Migration
-- Migration: 20261130000000_initial_schema.sql
-- =============================================================================

-- Enable pgcrypto / uuid-ossp for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Farmers Table
-- Central profile and identity for registered farmers.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farmers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rythu_id VARCHAR(20) UNIQUE NOT NULL,
  farmer_name TEXT DEFAULT '',
  language_id VARCHAR(10) DEFAULT 'en',
  security_question TEXT NOT NULL,
  security_question_language VARCHAR(10) DEFAULT 'en',
  security_question_key VARCHAR(100) DEFAULT '',
  security_answer_hash JSONB NOT NULL,
  pin_hash JSONB DEFAULT NULL,
  auth_method VARCHAR(20) DEFAULT 'security_question',
  pin_updated_at TIMESTAMPTZ DEFAULT NULL,
  region JSONB DEFAULT '{}'::jsonb,
  auth_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for instant lookup by rythu_id during login and verification
CREATE UNIQUE INDEX IF NOT EXISTS idx_farmers_rythu_id ON farmers (rythu_id);

-- -----------------------------------------------------------------------------
-- 2. Farmer Sessions Table
-- Persistent sessions surviving server restarts.
-- Stores only the SHA-256 cryptographic hash of the bearer token, never plaintext.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farmer_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  last_used_at TIMESTAMPTZ DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_farmer_sessions_token_hash ON farmer_sessions (token_hash);
CREATE INDEX IF NOT EXISTS idx_farmer_sessions_farmer_id ON farmer_sessions (farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_sessions_expires_at ON farmer_sessions (expires_at);

-- -----------------------------------------------------------------------------
-- 3. Farmer Notes Table
-- Structured personal farming notes per farmer.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farmer_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  content JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farmer_notes_farmer_id ON farmer_notes (farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_notes_created_at ON farmer_notes (farmer_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 4. Farmer Conversations Table
-- Conversation history and multi-turn advice transcripts per farmer.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farmer_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  content JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farmer_conversations_farmer_id ON farmer_conversations (farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_conversations_created_at ON farmer_conversations (farmer_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 5. Farmer Migration Logs Table
-- Idempotent audit trail for migrating legacy records (MongoDB & localStorage).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farmer_migration_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type VARCHAR(50) NOT NULL,
  record_id TEXT NOT NULL,
  status VARCHAR(20) NOT NULL,
  details JSONB,
  migrated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farmer_migration_logs_record ON farmer_migration_logs (source_type, record_id);

-- -----------------------------------------------------------------------------
-- Helper function to automatically update `updated_at` timestamps
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_farmers_updated_at ON farmers;
CREATE TRIGGER trg_farmers_updated_at
  BEFORE UPDATE ON farmers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_farmer_notes_updated_at ON farmer_notes;
CREATE TRIGGER trg_farmer_notes_updated_at
  BEFORE UPDATE ON farmer_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_farmer_conversations_updated_at ON farmer_conversations;
CREATE TRIGGER trg_farmer_conversations_updated_at
  BEFORE UPDATE ON farmer_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
