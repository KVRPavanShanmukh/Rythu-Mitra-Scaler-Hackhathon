/**
 * Farmer Account Migration Utility for Rythu Mitra.
 *
 * Facilitates migrating legacy browser `localStorage`-based farmer profiles
 * to the remote Supabase PostgreSQL database.
 */

import { registerFarmerDb } from './farmerApiDb.js';

const FARMERS_CACHE_KEY = 'rythu_mitra_farmers_cache_v1';

/**
 * Reads all legacy farmer profiles from localStorage.
 * Returns an array of summary objects: [{ id, languageId, createdAt, noteCount, historyCount }].
 */
export function getLocalFarmers() {
  try {
    const raw = localStorage.getItem(FARMERS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return [];

    return Object.values(parsed).map((record) => ({
      id: record.id,
      languageId: record.languageId || 'en',
      stateId: record.stateId || '',
      stateLabel: record.stateLabel || '',
      slangId: record.slangId || '',
      slangLabel: record.slangLabel || '',
      questionKey: record.security?.questionId || '',
      noteCount: Array.isArray(record.notes) ? record.notes.length : 0,
      historyCount: Array.isArray(record.history) ? record.history.length : 0,
      createdAt: record.createdAt || '',
    }));
  } catch {
    return [];
  }
}

/**
 * Migrates a legacy local farmer account to Supabase PostgreSQL.
 *
 * @param {object} opts
 * @param {string} opts.farmerId         — Existing 5-6 digit ID
 * @param {string} opts.securityQuestion — Security question text in original script
 * @param {string} opts.securityQuestionKey — e.g. 'village'
 * @param {string} opts.securityAnswer   — Verified answer typed by farmer
 * @param {string} [opts.languageId]
 * @returns {Promise<{ rythuId, sessionToken, farmer, reassignedFrom }>}
 */
export async function migrateLocalFarmerToPostgres({
  farmerId,
  securityQuestion,
  securityQuestionKey,
  securityAnswer,
  languageId,
}) {
  let localData = null;
  try {
    const raw = localStorage.getItem(FARMERS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      localData = parsed?.[farmerId] || null;
    }
  } catch {
    // ignore
  }

  const region = {
    stateId: localData?.stateId || '',
    stateLabel: localData?.stateLabel || '',
    slangId: localData?.slangId || '',
    slangLabel: localData?.slangLabel || '',
  };

  const regResult = await registerFarmerDb({
    customId: farmerId,
    securityQuestion,
    securityQuestionKey: securityQuestionKey || localData?.security?.questionId || '',
    securityQuestionLanguage: languageId || localData?.languageId || 'en',
    securityAnswer,
    languageId: languageId || localData?.languageId || 'en',
    region,
  });

  return regResult;
}

// Backward-compatible alias
export const migrateLocalFarmerToMongo = migrateLocalFarmerToPostgres;
