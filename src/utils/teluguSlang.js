/**
 * Backward-compatible Telugu Slang & Regional Vocabulary module.
 * Re-exports Telugu entries from the multilingual regionalVocabulary layer so
 * existing callers and helpers keep working seamlessly.
 */

import {
  formatTextInRegionalSlang,
  getRegionMeta,
  getRegionsForLanguage,
  normalizeRegionalExpressions as normalizeMultilingualRegionalExpressions,
} from '../services/i18n/regionalVocabulary.js';

const teRegions = getRegionsForLanguage('te');

export const STATES_AND_SLANGS = [
  {
    stateId: 'ap',
    stateLabel: 'ఆంధ్రప్రదేశ్ (Andhra Pradesh)',
    shortLabel: 'ఆంధ్రప్రదేశ్',
    slangs: teRegions
      .filter((r) => r.stateId === 'ap')
      .map((r) => ({
        slangId: r.regionId,
        slangLabel: r.shortLabel || r.label,
        districts: r.districts,
        samplePhrase: r.samplePhrase,
      })),
  },
  {
    stateId: 'ts',
    stateLabel: 'తెలంగాణ (Telangana)',
    shortLabel: 'తెలంగాణ',
    slangs: teRegions
      .filter((r) => r.stateId === 'ts')
      .map((r) => ({
        slangId: r.regionId,
        slangLabel: r.shortLabel || r.label,
        districts: r.districts,
        samplePhrase: r.samplePhrase,
      })),
  },
  {
    stateId: 'other',
    stateLabel: 'ఇతర రాష్ట్రం (తెలుగు)',
    shortLabel: 'ఇతర రాష్ట్రం',
    slangs: teRegions
      .filter((r) => r.stateId === 'other')
      .map((r) => ({
        slangId: r.regionId,
        slangLabel: r.shortLabel || r.label,
        districts: r.districts,
        samplePhrase: r.samplePhrase,
      })),
  },
];

export function getSlangMeta(slangId) {
  const region = getRegionMeta('te', slangId);
  return {
    slangId: region.regionId,
    slangLabel: region.shortLabel || region.label,
    stateId: region.stateId,
    stateLabel: region.stateLabel,
    districts: region.districts,
    samplePhrase: region.samplePhrase,
  };
}

export function normalizeRegionalExpressions(rawText, slangId = 'coastal') {
  return normalizeMultilingualRegionalExpressions(rawText, 'te', slangId);
}

export function formatTextInSlang(standardText, slangId) {
  return formatTextInRegionalSlang(standardText, 'te', slangId);
}
