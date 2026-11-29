/**
 * Privacy-Preserving Approximate Location Inference for Language Suggestion.
 *
 * PRIVACY & CONSENT RULES:
 * 1. Never requests browser Geolocation automatically on page load.
 * 2. Runs only when the user explicitly clicks "Use my location to suggest my language".
 * 3. Never stores exact latitude/longitude in localStorage.
 * 4. Never transmits GPS coordinates to external servers or TTS endpoints.
 * 5. Never auto-switches language; returns a suggestion that requires confirmation.
 * 6. Marks multilingual cities and interstate border belts as ambiguous rather than guessing confidently.
 */

import { LANGUAGE_IDS } from './languageConfig.js';

const AMBIGUOUS_METRO_OR_BORDER_ZONES = [
  {
    name: 'Hyderabad Metro',
    stateName: 'Telangana',
    minLat: 17.2,
    maxLat: 17.6,
    minLng: 78.25,
    maxLng: 78.65,
    candidateLanguages: [LANGUAGE_IDS.TELUGU, LANGUAGE_IDS.ENGLISH],
  },
  {
    name: 'Bengaluru / Hosur Border',
    stateName: 'Karnataka–Tamil Nadu border',
    minLat: 12.65,
    maxLat: 13.15,
    minLng: 77.4,
    maxLng: 77.9,
    candidateLanguages: [
      LANGUAGE_IDS.KANNADA,
      LANGUAGE_IDS.TAMIL,
      LANGUAGE_IDS.ENGLISH,
    ],
  },
  {
    name: 'Chennai Metro',
    stateName: 'Tamil Nadu',
    minLat: 12.9,
    maxLat: 13.2,
    minLng: 80.1,
    maxLng: 80.35,
    candidateLanguages: [LANGUAGE_IDS.TAMIL, LANGUAGE_IDS.ENGLISH],
  },
  {
    name: 'Kasaragod–Mangaluru Border',
    stateName: 'Kerala–Karnataka border',
    minLat: 12.4,
    maxLat: 12.95,
    minLng: 74.8,
    maxLng: 75.25,
    candidateLanguages: [LANGUAGE_IDS.MALAYALAM, LANGUAGE_IDS.KANNADA],
  },
  {
    name: 'Chittoor–Vellore–Kolar Tri-Border',
    stateName: 'AP–TN–KA border',
    minLat: 12.75,
    maxLat: 13.3,
    minLng: 78.05,
    maxLng: 79.35,
    candidateLanguages: [
      LANGUAGE_IDS.TELUGU,
      LANGUAGE_IDS.TAMIL,
      LANGUAGE_IDS.KANNADA,
    ],
  },
];

const BROAD_STATE_ZONES = [
  {
    stateCode: 'KL',
    stateName: 'Kerala',
    suggestedLanguage: LANGUAGE_IDS.MALAYALAM,
    minLat: 8.15,
    maxLat: 12.5,
    minLng: 74.85,
    maxLng: 77.42,
    pickRegionId: (lat) => {
      if (lat >= 10.9) return 'malabar';
      if (lat >= 9.75) return 'central_kerala';
      return 'travancore';
    },
  },
  {
    stateCode: 'TN',
    stateName: 'Tamil Nadu',
    suggestedLanguage: LANGUAGE_IDS.TAMIL,
    minLat: 8.05,
    maxLat: 13.5,
    minLng: 76.7,
    maxLng: 80.36,
    pickRegionId: (lat, lng) => {
      if (lat >= 10.6 && lng <= 78.15) return 'kongu';
      if (lat >= 11.7) return 'chennai_north';
      return 'madurai_south';
    },
  },
  {
    stateCode: 'KA',
    stateName: 'Karnataka',
    suggestedLanguage: LANGUAGE_IDS.KANNADA,
    minLat: 11.55,
    maxLat: 18.45,
    minLng: 74.05,
    maxLng: 77.65,
    pickRegionId: (lat, lng) => {
      if (lat >= 14.5) return 'north_karnataka';
      if (lng <= 75.35) return 'coastal_karnataka';
      if (lat <= 12.65) return 'mysuru';
      return 'bengaluru_south';
    },
  },
  {
    stateCode: 'AP',
    stateName: 'Andhra Pradesh',
    suggestedLanguage: LANGUAGE_IDS.TELUGU,
    minLat: 12.6,
    maxLat: 19.15,
    minLng: 76.75,
    maxLng: 84.8,
    pickRegionId: (lat, lng) => {
      if (lat >= 17.4 && lng >= 82.2) return 'uttarandhra';
      if (lat <= 15.8 && lng <= 79.4) return 'rayalaseema';
      return 'coastal';
    },
  },
  {
    stateCode: 'TS',
    stateName: 'Telangana',
    suggestedLanguage: LANGUAGE_IDS.TELUGU,
    minLat: 15.85,
    maxLat: 19.95,
    minLng: 77.2,
    maxLng: 81.35,
    pickRegionId: () => 'telangana',
  },
];

function inBox(lat, lng, box) {
  return (
    lat >= box.minLat &&
    lat <= box.maxLat &&
    lng >= box.minLng &&
    lng <= box.maxLng
  );
}

/**
 * Pure local coordinate -> coarse state/region inference.
 * Coordinates exist only in memory during this call and are never returned.
 */
export function inferRegionFromCoordinates(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return {
      status: 'unavailable',
      stateCode: null,
      stateName: '',
      suggestedLanguage: null,
      suggestedRegionId: null,
      isAmbiguous: true,
      candidateLanguages: [],
    };
  }

  const metroOrBorder = AMBIGUOUS_METRO_OR_BORDER_ZONES.find((zone) =>
    inBox(lat, lng, zone)
  );
  if (metroOrBorder) {
    return {
      status: 'ambiguous',
      stateCode: 'BORDER_OR_METRO',
      stateName: metroOrBorder.stateName,
      suggestedLanguage: null,
      suggestedRegionId: null,
      isAmbiguous: true,
      candidateLanguages: metroOrBorder.candidateLanguages,
    };
  }

  // Evaluate Telangana slightly before generic AP northern overlap (north of 16.5 & west of 79.9)
  if (lat >= 16.55 && lat <= 19.95 && lng >= 77.2 && lng <= 80.1) {
    return {
      status: 'suggested',
      stateCode: 'TS',
      stateName: 'Telangana',
      suggestedLanguage: LANGUAGE_IDS.TELUGU,
      suggestedRegionId: 'telangana',
      isAmbiguous: false,
      candidateLanguages: [LANGUAGE_IDS.TELUGU],
    };
  }

  // Evaluate Karnataka before Kerala/AP where boxes meet
  const matches = BROAD_STATE_ZONES.filter((zone) => inBox(lat, lng, zone));

  if (matches.length === 1) {
    const matched = matches[0];
    return {
      status: 'suggested',
      stateCode: matched.stateCode,
      stateName: matched.stateName,
      suggestedLanguage: matched.suggestedLanguage,
      suggestedRegionId: matched.pickRegionId(lat, lng),
      isAmbiguous: false,
      candidateLanguages: [matched.suggestedLanguage],
    };
  }

  if (matches.length > 1) {
    // Disambiguate clear state interiors vs border overlap
    if (lat <= 11.4 && lng <= 76.6) {
      return {
        status: 'suggested',
        stateCode: 'KL',
        stateName: 'Kerala',
        suggestedLanguage: LANGUAGE_IDS.MALAYALAM,
        suggestedRegionId: lat >= 10.9 ? 'malabar' : lat >= 9.75 ? 'central_kerala' : 'travancore',
        isAmbiguous: false,
        candidateLanguages: [LANGUAGE_IDS.MALAYALAM],
      };
    }

    if (lng >= 79.4 && lat <= 13.4) {
      return {
        status: 'suggested',
        stateCode: 'TN',
        stateName: 'Tamil Nadu',
        suggestedLanguage: LANGUAGE_IDS.TAMIL,
        suggestedRegionId: lat >= 11.7 ? 'chennai_north' : 'madurai_south',
        isAmbiguous: false,
        candidateLanguages: [LANGUAGE_IDS.TAMIL],
      };
    }

    if (lng >= 79.4 && lat > 13.45) {
      return {
        status: 'suggested',
        stateCode: 'AP',
        stateName: 'Andhra Pradesh',
        suggestedLanguage: LANGUAGE_IDS.TELUGU,
        suggestedRegionId: lat >= 17.4 && lng >= 82.2 ? 'uttarandhra' : 'coastal',
        isAmbiguous: false,
        candidateLanguages: [LANGUAGE_IDS.TELUGU],
      };
    }

    return {
      status: 'ambiguous',
      stateCode: 'BORDER',
      stateName: `${matches.map((m) => m.stateName).join(' / ')} border area`,
      suggestedLanguage: null,
      suggestedRegionId: null,
      isAmbiguous: true,
      candidateLanguages: [...new Set(matches.map((m) => m.suggestedLanguage))],
    };
  }

  return {
    status: 'outside_coverage',
    stateCode: 'OTHER',
    stateName: '',
    suggestedLanguage: null,
    suggestedRegionId: null,
    isAmbiguous: true,
    candidateLanguages: [],
  };
}

/**
 * Explicitly triggered by user click. Requests browser Geolocation once,
 * infers coarse state locally, and discards coordinates immediately.
 */
export function requestApproximateLocationSuggestion(geolocationApi) {
  const geo =
    geolocationApi ||
    (typeof navigator !== 'undefined' ? navigator.geolocation : null);

  if (!geo || typeof geo.getCurrentPosition !== 'function') {
    return Promise.resolve({
      permission: 'unavailable',
      suggestion: {
        status: 'unavailable',
        stateCode: null,
        stateName: '',
        suggestedLanguage: null,
        suggestedRegionId: null,
        isAmbiguous: true,
        candidateLanguages: [],
      },
    });
  }

  return new Promise((resolve) => {
    geo.getCurrentPosition(
      (position) => {
        const coords = position?.coords || {};
        const suggestion = inferRegionFromCoordinates(
          coords.latitude,
          coords.longitude
        );
        resolve({
          permission: 'granted',
          suggestion,
        });
      },
      (err) => {
        const denied = err && (err.code === 1 || err.PERMISSION_DENIED === 1);
        resolve({
          permission: denied ? 'denied' : 'unavailable',
          suggestion: {
            status: denied ? 'denied' : 'unavailable',
            stateCode: null,
            stateName: '',
            suggestedLanguage: null,
            suggestedRegionId: null,
            isAmbiguous: true,
            candidateLanguages: [],
          },
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 600000,
      }
    );
  });
}
