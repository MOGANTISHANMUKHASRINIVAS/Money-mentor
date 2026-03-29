const BASE_URL = "https://api.mfapi.in/mf";

/**
 * Search mutual funds by name/keyword
 * @param {string} query
 * @returns {Promise<Array<{schemeCode: number, schemeName: string}>>}
 */
export async function searchFunds(query) {
  if (!query || query.trim().length < 2) return [];
  const res = await fetch(`${BASE_URL}/search?q=${encodeURIComponent(query.trim())}`);
  if (!res.ok) throw new Error("Failed to search funds. Please try again.");
  const data = await res.json();
  return Array.isArray(data) ? data.slice(0, 15) : [];
}

/**
 * Fetch full NAV history for a scheme
 * @param {number|string} schemeCode
 * @returns {Promise<{ meta: Object, data: Array<{date: string, nav: string}> }>}
 */
export async function fetchNAVHistory(schemeCode) {
  const res = await fetch(`${BASE_URL}/${schemeCode}`);
  if (!res.ok) throw new Error("Failed to fetch NAV data. Please try again.");
  const json = await res.json();
  if (!json.data || !Array.isArray(json.data)) {
    throw new Error("Invalid NAV data received.");
  }
  return json;
}
