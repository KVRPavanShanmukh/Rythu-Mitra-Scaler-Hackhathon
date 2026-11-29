/**
 * Persistent User Language & Regional Context Preference Manager (`localStorage`).
 *
 * Strictly enforces:
 * - Default language is English (`en`) when no explicit choice has been stored.
 * - Switching language never overwrites Farmer ID, conversation history, or Notes.
 * - Never stores GPS coordinates (only optional UX status: 'unset' | 'granted' | 'denied' | 'unavailable').
 */

import {
  DEFAULT_LANGUAGE,
  getLanguageConfig,
  isValidLanguageId,
  normalizeLanguageId,
} from './languageConfig.js';
import { getRegionMeta } from './regionalVocabulary.js';

const LANGUAGE_PREF_KEY = 'rythu_mitra_language_pref_v1';

const DEFAULT_PREFS = {
  languageId: DEFAULT_LANGUAGE,
  regionId: getLanguageConfig(DEFAULT_LANGUAGE).defaultRegionId,
  locationPermission: 'unset', // 'unset' | 'granted' | 'denied' | 'unavailable'
  suggestionDismissed: false,
  updatedAt: null,
};

export function loadLanguagePreferences() {
  try {
    if (typeof localStorage === 'undefined') {
      return { ...DEFAULT_PREFS };
    }
    const raw = localStorage.getItem(LANGUAGE_PREF_KEY);
    if (!raw) {
      return { ...DEFAULT_PREFS };
    }
    const parsed = JSON.parse(raw);
    const languageId = isValidLanguageId(parsed?.languageId)
      ? parsed.languageId
      : DEFAULT_LANGUAGE;
    const region = getRegionMeta(languageId, parsed?.regionId);
    return {
      languageId,
      regionId: region.regionId,
      locationPermission: parsed?.locationPermission || 'unset',
      suggestionDismissed: Boolean(parsed?.suggestionDismissed),
      updatedAt: parsed?.updatedAt || null,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveLanguagePreferences(partial) {
  const current = loadLanguagePreferences();
  const nextLanguageId = partial?.languageId
    ? normalizeLanguageId(partial.languageId)
    : current.languageId;

  const targetRegionId =
    partial?.regionId ||
    (nextLanguageId !== current.languageId
      ? getLanguageConfig(nextLanguageId).defaultRegionId
      : current.regionId);

  const region = getRegionMeta(nextLanguageId, targetRegionId);

  const next = {
    languageId: nextLanguageId,
    regionId: region.regionId,
    locationPermission:
      partial?.locationPermission || current.locationPermission || 'unset',
    suggestionDismissed:
      typeof partial?.suggestionDismissed === 'boolean'
        ? partial.suggestionDismissed
        : current.suggestionDismissed,
    updatedAt: new Date().toISOString(),
  };

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANGUAGE_PREF_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }

  return next;
}

export function clearLanguagePreferences() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(LANGUAGE_PREF_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return { ...DEFAULT_PREFS };
}
