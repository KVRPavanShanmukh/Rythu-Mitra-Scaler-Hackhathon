/**
 * Database Connection Manager for Rythu Mitra (Supabase PostgreSQL).
 *
 * Connects to Supabase PostgreSQL via `DATABASE_URL` or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
 * Completely replaces the legacy MongoDB connection manager.
 */

import {
  isPostgresConfigured,
  connectAndInitialize,
  closeDatabaseConnections,
  getDbClient,
} from './postgres.js';

export const isDatabaseConfigured = isPostgresConfigured;
export const connectToDatabase = connectAndInitialize;

// Backward-compatible alias
export const isMongoDbConfigured = isPostgresConfigured;

export {
  isPostgresConfigured,
  connectAndInitialize,
  closeDatabaseConnections,
  getDbClient,
};
