-- =============================================================================
-- Rythu Mitra: Supabase RLS & Role Grant Hardening (Manual Review & Execution)
-- Migration: 20261204000000_harden_rls_and_grants.sql
--
-- IMPORTANT:
-- - Do NOT execute blindly without first backing up current grants/policies.
-- - The Rythu Mitra backend connects as `postgres` (direct pg.Pool) or
--   `service_role` (Supabase REST fallback). Neither the frontend nor backend
--   uses `anon` or `authenticated`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. PRE-CHANGE BACKUP / SNAPSHOT QUERY (Run first and save output)
-- -----------------------------------------------------------------------------
-- SELECT table_name, grantee, privilege_type
-- FROM information_schema.role_table_grants
-- WHERE table_schema = 'public'
--   AND table_name IN (
--     'farmers',
--     'farmer_sessions',
--     'farmer_notes',
--     'farmer_conversations',
--     'farmer_migration_logs'
--   )
-- ORDER BY table_name, grantee, privilege_type;

-- -----------------------------------------------------------------------------
-- 2. ENABLE ROW LEVEL SECURITY IN VERSION-CONTROLLED SCHEMA
-- -----------------------------------------------------------------------------
ALTER TABLE public.farmers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_migration_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. REVOKE UNUSED PUBLIC / SUPABASE CLIENT ROLE GRANTS
-- -----------------------------------------------------------------------------
REVOKE ALL ON TABLE public.farmers FROM anon, authenticated;
REVOKE ALL ON TABLE public.farmer_sessions FROM anon, authenticated;
REVOKE ALL ON TABLE public.farmer_notes FROM anon, authenticated;
REVOKE ALL ON TABLE public.farmer_conversations FROM anon, authenticated;
REVOKE ALL ON TABLE public.farmer_migration_logs FROM anon, authenticated;

-- Confirm privileged backend roles retain access (`postgres` & `service_role`):
-- SELECT table_name, grantee, privilege_type
-- FROM information_schema.role_table_grants
-- WHERE table_schema = 'public'
--   AND table_name IN (
--     'farmers', 'farmer_sessions', 'farmer_notes', 'farmer_conversations', 'farmer_migration_logs'
--   )
--   AND grantee IN ('postgres', 'service_role', 'anon', 'authenticated')
-- ORDER BY table_name, grantee, privilege_type;

-- -----------------------------------------------------------------------------
-- 4. ROLLBACK PROCEDURE (Only if Supabase client roles are needed in future)
-- -----------------------------------------------------------------------------
-- GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
--   ON TABLE public.farmers TO anon, authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
--   ON TABLE public.farmer_sessions TO anon, authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
--   ON TABLE public.farmer_notes TO anon, authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
--   ON TABLE public.farmer_conversations TO anon, authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
--   ON TABLE public.farmer_migration_logs TO anon, authenticated;
