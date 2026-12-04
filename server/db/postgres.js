/**
 * Supabase PostgreSQL Database & Repository Layer for Rythu Mitra.
 *
 * Supports:
 * - PostgreSQL direct/pooler connection string via `DATABASE_URL` (using node-postgres `pg.Pool`).
 * - Supabase REST API via `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (using `@supabase/supabase-js`).
 *
 * Properties:
 * - Never exposes credentials or service-role keys to client.
 * - Connection pooling with automatic reconnection.
 * - Idempotent schema initialization on startup when using direct PostgreSQL.
 * - Sanitized logging (redacts user:pass@ from logs).
 */

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
import { redactSensitiveLogText, redactSupabaseUrl } from '../auth/serverCrypto.js';

// Auto-load root .env in Node runtime if present
if (typeof process !== 'undefined' && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile();
  } catch {
    // .env is optional; ignore when running in Docker or CI where env vars are injected directly
  }
}

const { Pool } = pg;

let _pool = null;
let _supabaseClient = null;
let _isConfigured = null;
let _isSchemaInitialized = false;

/**
 * Returns true if PostgreSQL/Supabase credentials are configured in the environment.
 */
export function isPostgresConfigured(env = process.env) {
  const dbUrl = (env.DATABASE_URL || env.POSTGRES_URL || env.SUPABASE_DB_URL || '').trim();
  if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
    return true;
  }
  const sbUrl = (env.SUPABASE_URL || '').trim();
  const sbKey = (env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_KEY || '').trim();
  return Boolean(sbUrl && sbKey && sbUrl.startsWith('https://'));
}

/**
 * Resolves PostgreSQL TLS options with strict certificate verification.
 * Supports hosting provider CA certificates via DATABASE_SSL_CA / SUPABASE_DB_CA_CERT /
 * PGSSL_CA (inline PEM) or PGSSLROOTCERT (file path), while preserving unencrypted
 * local development connections on localhost / 127.0.0.1 / ::1.
 */
export function resolvePostgresSslOptions(dbUrl, env = process.env) {
  let hostname = '';
  let sslMode = (env?.PGSSLMODE || '').trim().toLowerCase();
  try {
    const parsed = new URL(dbUrl);
    hostname = (parsed.hostname || '').toLowerCase();
    sslMode = (parsed.searchParams.get('sslmode') || sslMode).toLowerCase();
  } catch {
    hostname = '';
  }

  const isLocalhost =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname === '[::1]';

  let ca = '';
  const inlineCa =
    (env?.DATABASE_SSL_CA || env?.SUPABASE_DB_CA_CERT || env?.PGSSL_CA || '').trim();
  if (inlineCa) {
    ca = inlineCa.replace(/\\n/g, '\n');
  } else if (typeof env?.PGSSLROOTCERT === 'string' && env.PGSSLROOTCERT.trim()) {
    ca = readFileSync(env.PGSSLROOTCERT.trim(), 'utf8');
  }

  const explicitRemoteSsl =
    sslMode === 'require' || sslMode === 'verify-ca' || sslMode === 'verify-full';

  if (isLocalhost && !ca && !explicitRemoteSsl) {
    return false;
  }

  if (sslMode === 'disable' && isLocalhost) {
    return false;
  }

  return ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: true };
}

/**
 * Gets or creates the PostgreSQL connection pool or Supabase client.
 * In serverless environments (Vercel/AWS Lambda), pools are bounded (max: 2)
 * and cached on globalThis to prevent exhausting the Supabase connection pooler.
 */
export function getDbClient(env = process.env) {
  const dbUrl = (env.DATABASE_URL || env.POSTGRES_URL || env.SUPABASE_DB_URL || '').trim();
  if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
    if (!globalThis._rythuPgPool) {
      const isServerless = Boolean(env.VERCEL || env.AWS_LAMBDA_FUNCTION_NAME || env.NETLIFY);
      const maxConnections = isServerless ? 2 : (Number(env.PG_MAX_POOL) || 10);
      const idleTimeoutMillis = isServerless ? 5000 : 30000;

      globalThis._rythuPgPool = new Pool({
        connectionString: dbUrl,
        ssl: resolvePostgresSslOptions(dbUrl, env),
        max: maxConnections,
        idleTimeoutMillis,
        connectionTimeoutMillis: 8000,
      });

      globalThis._rythuPgPool.on('error', (err) => {
        console.error('[Rythu Mitra DB] Unexpected error on idle client:', redactSensitiveLogText(err?.message));
      });
    }
    _pool = globalThis._rythuPgPool;
    return { type: 'pg', client: _pool };
  }

  const sbUrl = (env.SUPABASE_URL || '').trim();
  const sbKey = (env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_KEY || '').trim();
  if (sbUrl && sbKey) {
    if (!globalThis._rythuSupabaseClient) {
      globalThis._rythuSupabaseClient = createClient(sbUrl, sbKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    _supabaseClient = globalThis._rythuSupabaseClient;
    return { type: 'supabase', client: _supabaseClient };
  }

  return { type: 'none', client: null };
}

/**
 * Redacts database credentials from a connection string for safe logging.
 */
export function redactDatabaseUrl(url) {
  if (!url || typeof url !== 'string') return '';
  return url.replace(/:\/\/[^@]+@/, '://<credentials>@');
}

/**
 * Ensures the database connection is ready and schema tables exist.
 */
export async function connectAndInitialize(env = process.env) {
  if (!isPostgresConfigured(env)) {
    throw new Error('Database is not configured. Set DATABASE_URL or SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY.');
  }

  const { type, client } = getDbClient(env);
  if (type === 'pg') {
    const rawUrl = env.DATABASE_URL || env.POSTGRES_URL || env.SUPABASE_DB_URL;
    // Verify connectivity with a quick ping
    const res = await client.query('SELECT 1 AS ready');
    if (!res?.rows?.[0]?.ready) {
      throw new Error('Database ping failed');
    }

    if (!globalThis._rythuSchemaInitialized) {
      // Check if schema tables already exist to avoid redundant DDL queries in serverless
      try {
        const check = await client.query(
          "SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'farmers' LIMIT 1"
        );
        if (!check?.rows?.length) {
          await ensureSchemaTables(client);
        } else {
          await ensurePinAuthColumns(client);
        }
      } catch {
        await ensureSchemaTables(client);
      }
      globalThis._rythuSchemaInitialized = true;
      _isSchemaInitialized = true;
    }

    console.log('[Rythu Mitra DB] Connected to PostgreSQL:', redactDatabaseUrl(rawUrl));
    return client;
  }

  if (type === 'supabase') {
    // Quick test against Supabase PostgREST
    const { error } = await client.from('farmers').select('id').limit(1);
    if (error && error.code !== 'PGRST116' && !error.message.includes('0 rows')) {
      // Table might not exist or auth failed
      if (error.code === '42P01') {
        throw new Error('Supabase tables missing. Please run supabase/migrations/20261130000000_initial_schema.sql in your Supabase SQL Editor.');
      }
      throw error;
    }
    console.log('[Rythu Mitra DB] Connected to Supabase PostgREST API:', redactSupabaseUrl(env.SUPABASE_URL));
    return client;
  }

  throw new Error('No valid database configuration found.');
}

/**
 * Automatically creates all schema tables if using direct PostgreSQL.
 */
async function ensureSchemaTables(pool) {
  const schemaSql = `
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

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

    CREATE UNIQUE INDEX IF NOT EXISTS idx_farmers_rythu_id ON farmers (rythu_id);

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

    CREATE TABLE IF NOT EXISTS farmer_notes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
      content JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_farmer_notes_farmer_id ON farmer_notes (farmer_id);

    CREATE TABLE IF NOT EXISTS farmer_conversations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
      content JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_farmer_conversations_farmer_id ON farmer_conversations (farmer_id);

    CREATE TABLE IF NOT EXISTS farmer_migration_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      source_type VARCHAR(50) NOT NULL,
      record_id TEXT NOT NULL,
      status VARCHAR(20) NOT NULL,
      details JSONB,
      migrated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_farmer_migration_logs_record ON farmer_migration_logs (source_type, record_id);
  `;

  await pool.query(schemaSql);
}

/**
 * Ensures 4-digit PIN columns exist on an already-initialized `farmers` table.
 */
async function ensurePinAuthColumns(pool) {
  await pool.query(`
    ALTER TABLE farmers
      ADD COLUMN IF NOT EXISTS pin_hash JSONB DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS auth_method VARCHAR(20) DEFAULT 'security_question',
      ADD COLUMN IF NOT EXISTS pin_updated_at TIMESTAMPTZ DEFAULT NULL;
  `);
}

/**
 * Computes a SHA-256 hash of a bearer session token.
 * Only this hash is stored in PostgreSQL, never the plaintext token.
 */
export function hashSessionToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return '';
  return createHash('sha256').update(rawToken).digest('hex');
}

// =============================================================================
// REPOSITORY LAYER (Unified between pg and Supabase PostgREST)
// =============================================================================

export async function findFarmerByRythuId(rythuId, { selectSensitive = false } = {}) {
  const { type, client } = getDbClient();
  const cleanId = (rythuId || '').trim();
  if (!cleanId) return null;

  if (type === 'pg') {
    const res = await client.query('SELECT * FROM farmers WHERE rythu_id = $1 LIMIT 1', [cleanId]);
    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return formatFarmerRecord(row, selectSensitive);
  }

  if (type === 'supabase') {
    const { data, error } = await client.from('farmers').select('*').eq('rythu_id', cleanId).maybeSingle();
    if (error || !data) return null;
    return formatFarmerRecord(data, selectSensitive);
  }

  return null;
}

export async function checkRythuIdExists(rythuId) {
  const cleanId = (rythuId || '').trim();
  if (!cleanId) return false;
  const { type, client } = getDbClient();

  if (type === 'pg') {
    const res = await client.query('SELECT id FROM farmers WHERE rythu_id = $1 LIMIT 1', [cleanId]);
    return res.rows.length > 0;
  }

  if (type === 'supabase') {
    const { data } = await client.from('farmers').select('id').eq('rythu_id', cleanId).maybeSingle();
    return Boolean(data?.id);
  }

  return false;
}

export async function createFarmer(farmerData) {
  const {
    rythuId,
    farmerName = '',
    languageId = 'en',
    securityQuestion,
    securityQuestionLanguage = 'en',
    securityQuestionKey = '',
    securityAnswerHash,
    pinHash = null,
    authMethod = pinHash ? 'pin' : 'security_question',
    region = {},
  } = farmerData;

  const { type, client } = getDbClient();
  const pinUpdatedAt = pinHash ? new Date().toISOString() : null;

  if (type === 'pg') {
    const sql = `
      INSERT INTO farmers (
        rythu_id, farmer_name, language_id, security_question,
        security_question_language, security_question_key,
        security_answer_hash, pin_hash, auth_method, pin_updated_at,
        region, auth_attempts, locked_until
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 0, NULL)
      RETURNING *
    `;
    const params = [
      rythuId,
      farmerName,
      languageId,
      securityQuestion,
      securityQuestionLanguage,
      securityQuestionKey,
      JSON.stringify(securityAnswerHash),
      pinHash ? JSON.stringify(pinHash) : null,
      authMethod,
      pinUpdatedAt,
      JSON.stringify(region),
    ];
    const res = await client.query(sql, params);
    return formatFarmerRecord(res.rows[0], false);
  }

  if (type === 'supabase') {
    const insertPayload = {
      rythu_id: rythuId,
      farmer_name: farmerName,
      language_id: languageId,
      security_question: securityQuestion,
      security_question_language: securityQuestionLanguage,
      security_question_key: securityQuestionKey,
      security_answer_hash: securityAnswerHash,
      region: region,
    };
    if (pinHash) {
      insertPayload.pin_hash = pinHash;
      insertPayload.auth_method = authMethod;
      insertPayload.pin_updated_at = pinUpdatedAt;
    }

    const { data, error } = await client
      .from('farmers')
      .insert(insertPayload)
      .select()
      .single();

    if (error) throw error;
    return formatFarmerRecord(data, false);
  }

  throw new Error('Database not connected');
}

export async function setFarmerPin(rythuId, pinHash) {
  const { type, client } = getDbClient();
  const cleanId = (rythuId || '').trim();
  if (!cleanId || !pinHash) return null;

  const nowIso = new Date().toISOString();

  if (type === 'pg') {
    const res = await client.query(
      `UPDATE farmers
       SET pin_hash = $1, auth_method = 'pin', pin_updated_at = NOW(),
           auth_attempts = 0, locked_until = NULL, updated_at = NOW()
       WHERE rythu_id = $2
       RETURNING *`,
      [JSON.stringify(pinHash), cleanId]
    );
    if (res.rows.length === 0) return null;
    return formatFarmerRecord(res.rows[0], false);
  }

  if (type === 'supabase') {
    const { data, error } = await client
      .from('farmers')
      .update({
        pin_hash: pinHash,
        auth_method: 'pin',
        pin_updated_at: nowIso,
        auth_attempts: 0,
        locked_until: null,
        updated_at: nowIso,
      })
      .eq('rythu_id', cleanId)
      .select()
      .maybeSingle();

    if (error || !data) return null;
    return formatFarmerRecord(data, false);
  }

  return null;
}

export async function updateFarmerProfile(rythuId, updates) {
  const { type, client } = getDbClient();
  const cleanId = (rythuId || '').trim();

  // Load existing farmer first
  const existing = await findFarmerByRythuId(cleanId, { selectSensitive: false });
  if (!existing) return null;

  if (type === 'pg') {
    const setClauses = [];
    const params = [cleanId];
    let idx = 2;

    if (typeof updates.farmerName === 'string') {
      setClauses.push(`farmer_name = $${idx++}`);
      params.push(updates.farmerName);
    }
    if (typeof updates.languageId === 'string') {
      setClauses.push(`language_id = $${idx++}`);
      params.push(updates.languageId);
    }
    if (updates.region && typeof updates.region === 'object') {
      setClauses.push(`region = $${idx++}`);
      params.push(JSON.stringify(updates.region));
    }

    if (setClauses.length > 0) {
      setClauses.push('updated_at = NOW()');
      const sql = `UPDATE farmers SET ${setClauses.join(', ')} WHERE rythu_id = $1 RETURNING *`;
      await client.query(sql, params);
    }

    // Update notes if provided
    if (Array.isArray(updates.notes)) {
      await saveFarmerNotes(existing.dbId, updates.notes);
    }
    // Update history if provided
    if (Array.isArray(updates.history)) {
      await saveFarmerConversations(existing.dbId, updates.history);
    }

    return getFullFarmerProfile(cleanId);
  }

  if (type === 'supabase') {
    const fields = {};
    if (typeof updates.farmerName === 'string') fields.farmer_name = updates.farmerName;
    if (typeof updates.languageId === 'string') fields.language_id = updates.languageId;
    if (updates.region && typeof updates.region === 'object') fields.region = updates.region;

    if (Object.keys(fields).length > 0) {
      fields.updated_at = new Date().toISOString();
      await client.from('farmers').update(fields).eq('rythu_id', cleanId);
    }

    if (Array.isArray(updates.notes)) {
      await saveFarmerNotes(existing.dbId, updates.notes);
    }
    if (Array.isArray(updates.history)) {
      await saveFarmerConversations(existing.dbId, updates.history);
    }

    return getFullFarmerProfile(cleanId);
  }

  return null;
}

export async function recordFailedAttempt(rythuId, maxAttempts = 5, lockoutMs = 120000) {
  const { type, client } = getDbClient();
  const cleanId = (rythuId || '').trim();
  if (!cleanId) return;

  if (type === 'pg') {
    await client.query(
      `UPDATE farmers
       SET auth_attempts = COALESCE(auth_attempts, 0) + 1,
           locked_until = CASE
             WHEN COALESCE(auth_attempts, 0) + 1 >= $1
               THEN NOW() + ($2 * INTERVAL '1 millisecond')
             ELSE locked_until
           END
       WHERE rythu_id = $3`,
      [maxAttempts, lockoutMs, cleanId]
    );
  } else if (type === 'supabase') {
    const farmer = await findFarmerByRythuId(cleanId, { selectSensitive: true });
    if (!farmer) return;
    const nextAttempts = (farmer.authAttempts || 0) + 1;
    const lockedUntil = nextAttempts >= maxAttempts ? new Date(Date.now() + lockoutMs) : null;
    await client
      .from('farmers')
      .update({ auth_attempts: nextAttempts, locked_until: lockedUntil?.toISOString() || null })
      .eq('rythu_id', cleanId);
  }
}

export async function clearFailedAttempts(rythuId) {
  const { type, client } = getDbClient();
  const cleanId = (rythuId || '').trim();

  if (type === 'pg') {
    await client.query(
      'UPDATE farmers SET auth_attempts = 0, locked_until = NULL WHERE rythu_id = $1',
      [cleanId]
    );
  } else if (type === 'supabase') {
    await client
      .from('farmers')
      .update({ auth_attempts: 0, locked_until: null })
      .eq('rythu_id', cleanId);
  }
}

// -----------------------------------------------------------------------------
// SESSIONS REPOSITORY (Persistent in PostgreSQL)
// -----------------------------------------------------------------------------

export async function createDbSession(farmerId, rawToken, ttlMs = 24 * 60 * 60 * 1000) {
  const { type, client } = getDbClient();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlMs);

  if (type === 'pg') {
    await client.query(
      `INSERT INTO farmer_sessions (farmer_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [farmerId, tokenHash, expiresAt]
    );
  } else if (type === 'supabase') {
    await client.from('farmer_sessions').insert({
      farmer_id: farmerId,
      token_hash: tokenHash,
      expires_at: expiresAt.toISOString(),
    });
  }

  return rawToken;
}

export async function validateDbSession(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const { type, client } = getDbClient();
  const tokenHash = hashSessionToken(rawToken);

  if (type === 'pg') {
    const res = await client.query(
      `SELECT s.farmer_id, s.expires_at, f.rythu_id
       FROM farmer_sessions s
       JOIN farmers f ON f.id = s.farmer_id
       WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > NOW()
       LIMIT 1`,
      [tokenHash]
    );
    if (res.rows.length === 0) return null;
    // Update last_used_at in background
    client.query('UPDATE farmer_sessions SET last_used_at = NOW() WHERE token_hash = $1', [tokenHash]).catch(() => {});
    return {
      farmerDbId: res.rows[0].farmer_id,
      rythuId: res.rows[0].rythu_id,
    };
  }

  if (type === 'supabase') {
    const { data, error } = await client
      .from('farmer_sessions')
      .select('farmer_id, expires_at, farmers!inner(rythu_id)')
      .eq('token_hash', tokenHash)
      .is('revoked_at', null)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (error || !data) return null;
    client.from('farmer_sessions').update({ last_used_at: new Date().toISOString() }).eq('token_hash', tokenHash).then(() => {}).catch(() => {});
    return {
      farmerDbId: data.farmer_id,
      rythuId: data.farmers?.rythu_id,
    };
  }

  return null;
}

export async function revokeDbSession(rawToken) {
  if (!rawToken) return;
  const { type, client } = getDbClient();
  const tokenHash = hashSessionToken(rawToken);

  if (type === 'pg') {
    await client.query('UPDATE farmer_sessions SET revoked_at = NOW() WHERE token_hash = $1', [tokenHash]);
  } else if (type === 'supabase') {
    await client.from('farmer_sessions').update({ revoked_at: new Date().toISOString() }).eq('token_hash', tokenHash);
  }
}

export async function revokeAllFarmerSessions(farmerDbId, { exceptRawToken = null } = {}) {
  if (!farmerDbId) return;
  const { type, client } = getDbClient();
  const exceptHash = exceptRawToken ? hashSessionToken(exceptRawToken) : null;

  if (type === 'pg') {
    if (exceptHash) {
      await client.query(
        'UPDATE farmer_sessions SET revoked_at = NOW() WHERE farmer_id = $1 AND revoked_at IS NULL AND token_hash <> $2',
        [farmerDbId, exceptHash]
      );
    } else {
      await client.query(
        'UPDATE farmer_sessions SET revoked_at = NOW() WHERE farmer_id = $1 AND revoked_at IS NULL',
        [farmerDbId]
      );
    }
  } else if (type === 'supabase') {
    let query = client
      .from('farmer_sessions')
      .update({ revoked_at: new Date().toISOString() })
      .eq('farmer_id', farmerDbId)
      .is('revoked_at', null);
    if (exceptHash) {
      query = query.neq('token_hash', exceptHash);
    }
    await query;
  }
}

export async function cleanupExpiredSessions() {
  const { type, client } = getDbClient();
  if (type === 'pg') {
    await client.query('DELETE FROM farmer_sessions WHERE expires_at < NOW() OR (revoked_at IS NOT NULL AND revoked_at < NOW() - INTERVAL \'7 days\')');
  } else if (type === 'supabase') {
    await client.from('farmer_sessions').delete().lt('expires_at', new Date().toISOString());
  }
}

// -----------------------------------------------------------------------------
// NOTES & CONVERSATIONS REPOSITORY
// -----------------------------------------------------------------------------

export async function getFarmerNotes(farmerDbId) {
  const { type, client } = getDbClient();
  if (type === 'pg') {
    const res = await client.query('SELECT content FROM farmer_notes WHERE farmer_id = $1 ORDER BY created_at ASC', [farmerDbId]);
    return res.rows.map((r) => r.content);
  }
  if (type === 'supabase') {
    const { data } = await client.from('farmer_notes').select('content').eq('farmer_id', farmerDbId).order('created_at', { ascending: true });
    return (data || []).map((r) => r.content);
  }
  return [];
}

async function replaceFarmerJsonCollection(
  client,
  type,
  tableName,
  farmerDbId,
  itemsArray,
  maxItems
) {
  const safeItems = (itemsArray || []).slice(0, maxItems);
  const serializedItems = safeItems.map((item) => JSON.stringify(item));

  if (type === 'pg') {
    const txClient = typeof client.connect === 'function' ? await client.connect() : client;
    const shouldRelease = typeof client.connect === 'function' && typeof txClient?.release === 'function';
    try {
      await txClient.query('BEGIN');
      await txClient.query(`DELETE FROM ${tableName} WHERE farmer_id = $1`, [farmerDbId]);
      for (const serialized of serializedItems) {
        await txClient.query(
          `INSERT INTO ${tableName} (farmer_id, content) VALUES ($1, $2)`,
          [farmerDbId, serialized]
        );
      }
      await txClient.query('COMMIT');
    } catch (err) {
      await txClient.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      if (shouldRelease) {
        txClient.release();
      }
    }
  } else if (type === 'supabase') {
    const parsedItems = serializedItems.map((s) => JSON.parse(s));
    const { error: delError } = await client.from(tableName).delete().eq('farmer_id', farmerDbId);
    if (delError) throw delError;
    if (parsedItems.length > 0) {
      const rows = parsedItems.map((content) => ({ farmer_id: farmerDbId, content }));
      const { error: insError } = await client.from(tableName).insert(rows);
      if (insError) throw insError;
    }
  }
}

export async function saveFarmerNotes(farmerDbId, notesArray, dbOverride = null) {
  const { type, client } = dbOverride || getDbClient();
  await replaceFarmerJsonCollection(client, type, 'farmer_notes', farmerDbId, notesArray, 120);
}

export async function getFarmerConversations(farmerDbId) {
  const { type, client } = getDbClient();
  if (type === 'pg') {
    const res = await client.query('SELECT content FROM farmer_conversations WHERE farmer_id = $1 ORDER BY created_at ASC', [farmerDbId]);
    return res.rows.map((r) => r.content);
  }
  if (type === 'supabase') {
    const { data } = await client.from('farmer_conversations').select('content').eq('farmer_id', farmerDbId).order('created_at', { ascending: true });
    return (data || []).map((r) => r.content);
  }
  return [];
}

export async function saveFarmerConversations(farmerDbId, conversationsArray, dbOverride = null) {
  const { type, client } = dbOverride || getDbClient();
  await replaceFarmerJsonCollection(
    client,
    type,
    'farmer_conversations',
    farmerDbId,
    conversationsArray,
    60
  );
}

/**
 * Loads full profile including mapped notes and history arrays.
 */
export async function getFullFarmerProfile(rythuId) {
  const farmer = await findFarmerByRythuId(rythuId, { selectSensitive: false });
  if (!farmer) return null;

  const [notes, history] = await Promise.all([
    getFarmerNotes(farmer.dbId),
    getFarmerConversations(farmer.dbId),
  ]);

  return {
    ...farmer,
    notes,
    history,
  };
}

// -----------------------------------------------------------------------------
// MIGRATION LOGGING
// -----------------------------------------------------------------------------

export async function logMigrationRecord(sourceType, recordId, status, details = {}) {
  const { type, client } = getDbClient();
  try {
    if (type === 'pg') {
      await client.query(
        'INSERT INTO farmer_migration_logs (source_type, record_id, status, details) VALUES ($1, $2, $3, $4)',
        [sourceType, String(recordId), status, JSON.stringify(details)]
      );
    } else if (type === 'supabase') {
      await client.from('farmer_migration_logs').insert({
        source_type: sourceType,
        record_id: String(recordId),
        status,
        details,
      });
    }
  } catch (err) {
    console.warn('[Rythu Mitra Migration] Could not log migration audit record:', redactSensitiveLogText(err?.message));
  }
}

// -----------------------------------------------------------------------------
// INTERNAL FORMATTER
// -----------------------------------------------------------------------------

function formatFarmerRecord(row, selectSensitive) {
  if (!row) return null;

  // Handle differences between pg rows and supabase json
  const region = typeof row.region === 'string' ? JSON.parse(row.region) : (row.region || {});
  const securityAnswerHash = typeof row.security_answer_hash === 'string'
    ? JSON.parse(row.security_answer_hash)
    : row.security_answer_hash;
  const pinHash = typeof row.pin_hash === 'string'
    ? (row.pin_hash ? JSON.parse(row.pin_hash) : null)
    : (row.pin_hash || null);
  const hasPin = Boolean(pinHash);

  const formatted = {
    dbId: row.id,
    rythuId: row.rythu_id,
    id: row.rythu_id, // compatibility alias for frontend
    farmerName: row.farmer_name || '',
    languageId: row.language_id || 'en',
    securityQuestion: row.security_question,
    securityQuestionLanguage: row.security_question_language || 'en',
    securityQuestionKey: row.security_question_key || '',
    hasPin,
    authMethod: row.auth_method || (hasPin ? 'pin' : 'security_question'),
    pinUpdatedAt: row.pin_updated_at || null,
    region: {
      stateId: region.stateId || '',
      stateLabel: region.stateLabel || '',
      slangId: region.slangId || '',
      slangLabel: region.slangLabel || '',
    },
    stateId: region.stateId || '',
    stateLabel: region.stateLabel || '',
    slangId: region.slangId || '',
    slangLabel: region.slangLabel || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (selectSensitive) {
    formatted.securityAnswerHash = securityAnswerHash;
    formatted.pinHash = pinHash;
    formatted.authAttempts = row.auth_attempts || 0;
    formatted.lockedUntil = row.locked_until ? new Date(row.locked_until) : null;
  }

  return formatted;
}

/**
 * Disconnects any active pool (for tests and graceful shutdown).
 */
export async function closeDatabaseConnections() {
  if (_pool) {
    await _pool.end();
    _pool = null;
  }
  _supabaseClient = null;
  _isSchemaInitialized = false;
}
