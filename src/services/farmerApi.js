const FARMERS_CACHE_KEY = 'rythu_mitra_farmers_cache_v1';
const ACTIVE_FARMER_ID_KEY = 'rythu_mitra_active_id_v1';

function readFarmersCache() {
  try {
    const raw = localStorage.getItem(FARMERS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeFarmersCache(farmersMap) {
  try {
    localStorage.setItem(FARMERS_CACHE_KEY, JSON.stringify(farmersMap));
  } catch {
    // Ignore browser cache quota errors
  }
}

function isValidFarmerId(id) {
  return typeof id === 'string' && /^\d{5,6}$/.test(id.trim());
}

function generateUniqueFarmerId(existingFarmers) {
  for (let attempt = 0; attempt < 500; attempt += 1) {
    const useSixDigits = attempt % 2 === 1;
    const min = useSixDigits ? 100000 : 10000;
    const max = useSixDigits ? 999999 : 99999;
    const candidate = String(Math.floor(min + Math.random() * (max - min + 1)));
    if (!existingFarmers[candidate]) {
      return candidate;
    }
  }
  throw new Error('Could not generate a unique Farmer ID.');
}

export function getSavedFarmerId() {
  try {
    const id = localStorage.getItem(ACTIVE_FARMER_ID_KEY);
    return id && /^\d{5,6}$/.test(id) ? id : '';
  } catch {
    return '';
  }
}

export function setSavedFarmerId(id) {
  try {
    if (id && /^\d{5,6}$/.test(id)) {
      localStorage.setItem(ACTIVE_FARMER_ID_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_FARMER_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Registers a farmer purely in browser cache (`localStorage`).
 * If a requested custom 5-6 digit ID is already assigned to another farmer,
 * automatically generates and assigns a new unique random 5-6 digit ID instead.
 */
export async function registerFarmer({ customId = '', languageId = 'en' } = {}) {
  const farmersMap = readFarmersCache();
  const requestedId = typeof customId === 'string' ? customId.trim() : '';

  let farmerId = '';
  let reassignedFrom = null;

  if (requestedId) {
    if (!isValidFarmerId(requestedId)) {
      throw new Error('Please enter a valid 5 or 6 digit Farmer ID.');
    }

    if (farmersMap[requestedId]) {
      farmerId = generateUniqueFarmerId(farmersMap);
      reassignedFrom = requestedId;
    } else {
      farmerId = requestedId;
    }
  } else {
    farmerId = generateUniqueFarmerId(farmersMap);
  }

  const now = new Date().toISOString();
  const newFarmer = {
    id: farmerId,
    languageId,
    stateId: '',
    stateLabel: '',
    slangId: '',
    slangLabel: '',
    history: [],
    notes: [],
    createdAt: now,
    updatedAt: now,
  };

  farmersMap[farmerId] = newFarmer;
  writeFarmersCache(farmersMap);

  return { farmer: newFarmer, reassignedFrom };
}

export async function fetchFarmerById(farmerId) {
  const cleanId = (farmerId || '').trim();
  const farmersMap = readFarmersCache();
  const found = farmersMap[cleanId];
  if (!found) {
    throw new Error('No account found with this Farmer ID.');
  }
  return found;
}

export async function updateFarmerProfile(farmerId, updates) {
  const cleanId = (farmerId || '').trim();
  const farmersMap = readFarmersCache();
  const existing = farmersMap[cleanId];
  if (!existing) {
    throw new Error('Farmer ID not found.');
  }

  const updated = {
    ...existing,
    ...(typeof updates.languageId === 'string'
      ? { languageId: updates.languageId }
      : {}),
    ...(typeof updates.stateId === 'string' ? { stateId: updates.stateId } : {}),
    ...(typeof updates.stateLabel === 'string'
      ? { stateLabel: updates.stateLabel }
      : {}),
    ...(typeof updates.slangId === 'string' ? { slangId: updates.slangId } : {}),
    ...(typeof updates.slangLabel === 'string'
      ? { slangLabel: updates.slangLabel }
      : {}),
    ...(Array.isArray(updates.history)
      ? { history: updates.history.slice(0, 60) }
      : {}),
    ...(Array.isArray(updates.notes)
      ? { notes: updates.notes.slice(0, 120) }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  farmersMap[cleanId] = updated;
  writeFarmersCache(farmersMap);
  return updated;
}
