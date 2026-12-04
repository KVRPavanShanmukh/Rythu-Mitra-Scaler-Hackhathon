/**
 * MongoDB -> Supabase PostgreSQL Data Migration Script for Rythu Mitra.
 *
 * Usage:
 *   node server/scripts/migrateMongoToPostgres.js [--dry-run] [--file <path-to-json-export>]
 *
 * Properties:
 * - Idempotent: Never overwrites existing PostgreSQL farmers.
 * - Preserves PBKDF2-SHA256 password hashes, Unicode script questions, notes, and conversations.
 * - Dry-run mode for safe preview.
 * - Structured audit logs in `farmer_migration_logs`.
 */

import { readFileSync, existsSync } from 'node:fs';
import {
  isPostgresConfigured,
  connectAndInitialize,
  checkRythuIdExists,
  createFarmer,
  saveFarmerNotes,
  saveFarmerConversations,
  logMigrationRecord,
  closeDatabaseConnections,
} from '../db/postgres.js';
import { maskIdentifier, redactSensitiveLogText } from '../auth/serverCrypto.js';

export async function runMigration({ records = [], dryRun = false } = {}) {
  const summary = {
    total: records.length,
    migrated: 0,
    skipped: 0,
    failed: 0,
    errors: [],
  };

  console.log(`[Migration] Starting migration: ${records.length} records. Dry-run: ${dryRun}`);

  for (const record of records) {
    const rythuId = record.rythuId || record.id;
    if (!rythuId || !/^\d{5,6}$/.test(String(rythuId).trim())) {
      summary.failed++;
      summary.errors.push({ id: rythuId, reason: 'Invalid or missing Rythu ID' });
      continue;
    }

    const cleanId = String(rythuId).trim();

    try {
      const maskedId = maskIdentifier(cleanId);
      // 1. Duplicate check (idempotent)
      const exists = await checkRythuIdExists(cleanId);
      if (exists) {
        summary.skipped++;
        console.log(`[Migration] Skipped farmer ${maskedId}: Already exists in PostgreSQL.`);
        if (!dryRun) {
          await logMigrationRecord('mongodb', cleanId, 'SKIPPED_DUPLICATE', { reason: 'Already exists' });
        }
        continue;
      }

      if (dryRun) {
        summary.migrated++;
        console.log(`[Migration] [DRY RUN] Would migrate farmer ${maskedId} ([REDACTED])`);
        continue;
      }

      // 2. Extract and format fields
      const securityQuestion = record.securityQuestion || record.security?.questionText || 'Security Question';
      const securityQuestionKey = record.securityQuestionKey || record.security?.questionId || 'village';
      const securityQuestionLanguage = record.securityQuestionLanguage || record.languageId || 'en';
      const securityAnswerHash = record.securityAnswerHash || {
        algorithm: record.security?.algorithm || 'PBKDF2-SHA256',
        saltHex: record.security?.saltHex || '',
        hashHex: record.security?.hashHex || '',
        iterations: record.security?.iterations || 100000,
      };

      const region = record.region || {
        stateId: record.stateId || '',
        stateLabel: record.stateLabel || '',
        slangId: record.slangId || '',
        slangLabel: record.slangLabel || '',
      };

      // 3. Create farmer record
      const farmer = await createFarmer({
        rythuId: cleanId,
        farmerName: record.farmerName || '',
        languageId: record.languageId || 'en',
        securityQuestion,
        securityQuestionLanguage,
        securityQuestionKey,
        securityAnswerHash,
        region,
      });

      // 4. Migrate notes
      const notes = Array.isArray(record.notes) ? record.notes : [];
      if (notes.length > 0) {
        await saveFarmerNotes(farmer.dbId, notes);
      }

      // 5. Migrate conversation history
      const history = Array.isArray(record.history) ? record.history : [];
      if (history.length > 0) {
        await saveFarmerConversations(farmer.dbId, history);
      }

      await logMigrationRecord('mongodb', cleanId, 'SUCCESS', {
        noteCount: notes.length,
        historyCount: history.length,
      });

      summary.migrated++;
      console.log(`[Migration] Successfully migrated farmer ${maskedId} with ${notes.length} notes, ${history.length} history items.`);
    } catch (err) {
      const safeErrMsg = redactSensitiveLogText(err?.message);
      summary.failed++;
      summary.errors.push({ id: maskIdentifier(cleanId), reason: safeErrMsg });
      console.error(`[Migration] Error migrating farmer ${maskIdentifier(cleanId)}:`, safeErrMsg);
      if (!dryRun) {
        await logMigrationRecord('mongodb', cleanId, 'FAILED', { error: safeErrMsg });
      }
    }
  }

  console.log('[Migration] Migration complete summary:', summary);
  return summary;
}

// CLI runner if executed directly
const isMain = process.argv[1] && process.argv[1].endsWith('migrateMongoToPostgres.js');
if (isMain) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const fileIdx = args.indexOf('--file');
  const filePath = fileIdx !== -1 ? args[fileIdx + 1] : null;

  async function main() {
    if (!isPostgresConfigured()) {
      console.error('[Migration Error] PostgreSQL/Supabase is not configured. Set DATABASE_URL or SUPABASE_URL in your environment.');
      process.exit(1);
    }

    let records = [];
    if (filePath && existsSync(filePath)) {
      try {
        const raw = readFileSync(filePath, 'utf-8');
        records = JSON.parse(raw);
        if (!Array.isArray(records)) {
          records = [records];
        }
      } catch (err) {
        console.error(`[Migration Error] Could not read JSON file from ${filePath}:`, err.message);
        process.exit(1);
      }
    } else {
      console.log('[Migration] No --file provided. Scanning for local cache export...');
    }

    try {
      await connectAndInitialize();
      await runMigration({ records, dryRun });
    } catch (err) {
      console.error('[Migration Fatal Error]:', err.message);
      process.exit(1);
    } finally {
      await closeDatabaseConnections();
    }
  }

  main();
}
