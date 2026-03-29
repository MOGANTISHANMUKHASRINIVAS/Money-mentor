/**
 * Parse date string "DD-MM-YYYY" → Date object
 */
function parseDate(dateStr) {
  const [dd, mm, yyyy] = dateStr.split("-");
  return new Date(`${yyyy}-${mm}-${dd}`);
}

/**
 * Get one NAV per month from the raw NAV array.
 * Picks the last entry of each month (earliest date available for that month).
 * Input: MFAPI data[] sorted latest-first (index 0 = most recent).
 *
 * @param {Array<{date: string, nav: string}>} navData - latest first
 * @returns {Array<{date: Date, nav: number}>} oldest first
 */
function getMonthlyNAVs(navData) {
  const monthMap = new Map(); // key: "YYYY-MM"

  for (const entry of navData) {
    const nav = parseFloat(entry.nav);
    if (isNaN(nav) || nav <= 0) continue;

    const d = parseDate(entry.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

    // Since navData is latest-first, later iterations are older dates
    // We want to keep one per month — last set wins = oldest within month
    monthMap.set(key, { date: d, nav });
  }

  // Sort oldest first (ascending)
  return Array.from(monthMap.values()).sort((a, b) => a.date - b.date);
}

/**
 * Calculate SIP returns.
 *
 * @param {Array<{date: string, nav: string}>} navData - raw from API (latest first)
 * @param {number} monthlyAmount - ₹ invested per month
 * @param {number} durationMonths - number of SIP installments
 * @returns {{
 *   totalInvested: number,
 *   currentValue: number,
 *   profitLoss: number,
 *   profitLossPercent: number,
 *   latestNAV: number,
 *   totalUnits: number,
 *   monthlyBreakdown: Array<{month: string, nav: number, units: number, cumUnits: number, cumValue: number}>
 * }}
 */
export function calculateSIP(navData, monthlyAmount, durationMonths) {
  if (!navData || navData.length === 0) throw new Error("No NAV data available.");
  if (monthlyAmount <= 0) throw new Error("Monthly investment must be greater than 0.");
  if (durationMonths <= 0) throw new Error("Duration must be at least 1 month.");

  const monthlyNAVs = getMonthlyNAVs(navData);

  if (monthlyNAVs.length === 0) throw new Error("Could not process NAV data.");

  // Use the last N months (most recent durationMonths)
  const available = monthlyNAVs.length;
  const count = Math.min(durationMonths, available);
  const selectedNAVs = monthlyNAVs.slice(available - count, available);

  let totalUnits = 0;
  const monthlyBreakdown = [];

  for (const entry of selectedNAVs) {
    const units = monthlyAmount / entry.nav;
    totalUnits += units;

    monthlyBreakdown.push({
      month: entry.date.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
      nav: entry.nav,
      units,
      cumUnits: totalUnits,
      cumValue: totalUnits * entry.nav,
    });
  }

  // Latest NAV is index 0 of raw data
  const latestNAV = parseFloat(navData[0].nav);
  const totalInvested = monthlyAmount * count;
  const currentValue = totalUnits * latestNAV;
  const profitLoss = currentValue - totalInvested;
  const profitLossPercent = (profitLoss / totalInvested) * 100;

  return {
    totalInvested,
    currentValue,
    profitLoss,
    profitLossPercent,
    latestNAV,
    totalUnits,
    actualMonths: count,
    monthlyBreakdown,
  };
}
