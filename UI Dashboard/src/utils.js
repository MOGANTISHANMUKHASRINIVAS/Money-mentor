// ============================================================
// UTILITY FUNCTIONS
// ============================================================

export const calcSIP = (targetCorpus, years, rateAnnual = 0.12) => {
  const n = years * 12;
  const r = rateAnnual / 12;
  if (r === 0) return targetCorpus / n;
  return (targetCorpus * r) / (Math.pow(1 + r, n) - 1);
};

export const calcFV = (monthly, years, rate = 0.12) => {
  const n = years * 12;
  const r = rate / 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
};

export const calcRetirementCorpus = (monthlyExpenses, years, inflationRate = 0.06) => {
  if (years <= 0) return monthlyExpenses * 12 * 25;
  const inflatedExpenses = monthlyExpenses * Math.pow(1 + inflationRate, years);
  return inflatedExpenses * 12 * 25; // 4% SWR
};

export const calcOldTax = ({ salary, hra80 = 0, investment80c = 0, nps = 0, homeLoanInterest = 0, section80D = 0 }) => {
  let taxable = salary - 50000; // standard deduction
  taxable -= Math.min(investment80c, 150000);
  taxable -= Math.min(nps, 50000);
  taxable -= Math.min(homeLoanInterest, 200000);
  taxable -= Math.min(hra80, salary * 0.4);
  taxable -= Math.min(section80D, 25000);
  taxable = Math.max(0, taxable);
  let tax = 0;
  if (taxable > 1000000) tax += (taxable - 1000000) * 0.3;
  if (taxable > 500000) tax += (Math.min(taxable, 1000000) - 500000) * 0.2;
  if (taxable > 250000) tax += (Math.min(taxable, 500000) - 250000) * 0.05;
  return { tax: Math.round(tax), taxable: Math.round(taxable) };
};

export const calcNewTax = ({ salary }) => {
  let taxable = Math.max(0, salary - 75000);
  let tax = 0;
  if (taxable > 1500000) tax += (taxable - 1500000) * 0.3;
  if (taxable > 1200000) tax += (Math.min(taxable, 1500000) - 1200000) * 0.2;
  if (taxable > 1000000) tax += (Math.min(taxable, 1200000) - 1000000) * 0.15;
  if (taxable > 700000) tax += (Math.min(taxable, 1000000) - 700000) * 0.1;
  if (taxable > 400000) tax += (Math.min(taxable, 700000) - 400000) * 0.05;
  return { tax: Math.round(tax), taxable: Math.round(taxable) };
};

export const fmt = (n) =>
  n >= 10000000 ? `₹${(n / 10000000).toFixed(2)}Cr`
  : n >= 100000 ? `₹${(n / 100000).toFixed(2)}L`
  : `₹${Math.round(n).toLocaleString("en-IN")}`;
