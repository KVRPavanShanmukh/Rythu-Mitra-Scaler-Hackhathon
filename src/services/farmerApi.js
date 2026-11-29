const ACTIVE_FARMER_ID_KEY = 'rythu_mitra_active_id_v1';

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

export async function registerFarmer({ customId = '' } = {}) {
  const response = await fetch('/api/farmer/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customId: customId.trim() }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'ఐడీ నమోదు చేయలేకపోయాము.');
  }
  return data.farmer;
}

export async function fetchFarmerById(farmerId) {
  const response = await fetch(`/api/farmer/${encodeURIComponent(farmerId)}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'రైతు ఐడీ కనిపించలేదు.');
  }
  return data.farmer;
}

export async function updateFarmerProfile(farmerId, updates) {
  const response = await fetch(`/api/farmer/${encodeURIComponent(farmerId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'వివరాలు సేవ్ చేయలేకపోయాము.');
  }
  return data.farmer;
}
