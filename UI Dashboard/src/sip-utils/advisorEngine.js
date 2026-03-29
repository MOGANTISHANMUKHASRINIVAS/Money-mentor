/**
 * AI Financial Advisor Engine
 * Calculates financial health, validates investment category, and generates an allocation strategy.
 */

export function analyzeProfile(profile) {
  const {
    age,
    income,
    expenses,
    savings,
    riskTolerance,
    goal,
    horizon,
    sipAmount,
    preferredCategory,
  } = profile;

  // Step 1: Analyze Financial Health
  const disposableIncome = income - expenses;
  const isSipAffordable = sipAmount <= disposableIncome;
  let affordabilityMessage = isSipAffordable
    ? `Great! Your SIP amount of ₹${sipAmount} is well within your disposable income of ₹${disposableIncome}.`
    : `Warning: Your SIP amount of ₹${sipAmount} exceeds your disposable income of ₹${disposableIncome}. Please review your expenses or lower the SIP amount.`;

  // Risk capacity calculation (simple heuristic based on age and savings)
  let riskCapacity = "Medium";
  if (age < 35 && (savings > expenses * 6 || income > expenses * 2)) {
    riskCapacity = "High";
  } else if (age > 55 || savings < expenses * 3) {
    riskCapacity = "Low";
  }

  // Step 2: Evaluate User's Preferred Category
  let recommendedCategory = preferredCategory;
  let categoryValid = true;
  let categoryReason = "Your category choice aligns perfectly with your profile.";

  // Validation Rules
  if (preferredCategory === "Equity" && horizon < 3) {
    recommendedCategory = "Debt";
    categoryValid = false;
    categoryReason = "Equity is volatile in the short term. For a horizon less than 3 years, Debt funds are safer to protect your capital.";
  } else if (preferredCategory === "Equity" && riskTolerance === "Low") {
    recommendedCategory = "Hybrid";
    categoryValid = false;
    categoryReason = "Equity carries high risk, which conflicts with your 'Low' risk tolerance. A Hybrid fund offers better downside protection.";
  } else if (preferredCategory === "Debt" && horizon > 7 && riskTolerance !== "Low") {
    recommendedCategory = "Equity";
    categoryValid = false;
    categoryReason = "For a horizon over 7 years, Debt funds may not beat inflation effectively. Equity is recommended for long-term wealth creation.";
  } else if (preferredCategory === "Debt" && goal === "Wealth Creation") {
    recommendedCategory = "Equity";
    categoryValid = false;
    categoryReason = "Wealth Creation requires inflation-beating returns, for which Equity is much better suited than Debt.";
  }

  // Step 3 & 4: Allocation Strategy and Fund Types
  let allocation = [];
  let fundTypes = [];
  
  if (recommendedCategory === "Equity") {
    if (riskTolerance === "High") {
      allocation = [
        { name: "Flexi Cap / Mid Cap", percent: 60, color: "#4ade80" },
        { name: "Index Fund (Large Cap)", percent: 40, color: "#c9a84c" }
      ];
      fundTypes = ["Flexi Cap Fund", "Mid Cap Fund", "Nifty 50 / Sensex Index Fund"];
    } else {
      allocation = [
        { name: "Index Fund (Large Cap)", percent: 70, color: "#c9a84c" },
        { name: "Flexi Cap Fund", percent: 30, color: "#4ade80" }
      ];
      fundTypes = ["Nifty 50 / Sensex Index Fund", "Flexi Cap Fund"];
    }
  } else if (recommendedCategory === "Hybrid") {
    allocation = [
      { name: "Equity Component", percent: 65, color: "#c9a84c" },
      { name: "Debt Component", percent: 35, color: "#60a5fa" }
    ];
    fundTypes = ["Aggressive Hybrid Fund", "Balanced Advantage Fund"];
  } else { // Debt
    allocation = [
      { name: "Short Duration / Liquid", percent: 100, color: "#60a5fa" }
    ];
    fundTypes = ["Short Duration Debt Fund", "Liquid Fund", "Corporate Bond Fund"];
  }

  // Step 5: Return Projections (Conservative: 8%, Moderate: 12%, Aggressive: 15%)
  const rates = {
    Conservative: 8,
    Moderate: 12,
    Aggressive: 15
  };
  
  if (recommendedCategory === "Debt") {
    rates.Conservative = 6;
    rates.Moderate = 7.5;
    rates.Aggressive = 9;
  } else if (recommendedCategory === "Hybrid") {
    rates.Conservative = 8;
    rates.Moderate = 10;
    rates.Aggressive = 12;
  }

  const projectionMonths = horizon * 12;
  const projections = {
    totalInvested: sipAmount * projectionMonths,
    chartData: [],
    scenarios: {}
  };

  // Generate chart data up to the horizon (yearly points for charting)
  for (let year = 1; year <= horizon; year++) {
    const months = year * 12;
    const dataPoint = { year };
    
    Object.entries(rates).forEach(([type, rate]) => {
      const monthlyRate = rate / 12 / 100;
      const futureValue = sipAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
      dataPoint[type] = futureValue;
      
      if (year === horizon) {
         projections.scenarios[type] = {
             value: futureValue,
             rate: rate
         };
      }
    });
    projections.chartData.push(dataPoint);
  }

  // Step 6: Risk Explanation
  let riskExplanation = "";
  if (recommendedCategory === "Equity") {
    riskExplanation = "Expect high volatility. In the short term, portfolio value might drop by 10-20% during market corrections, but historical data shows recovery over 5+ years.";
  } else if (recommendedCategory === "Hybrid") {
    riskExplanation = "Moderate volatility. The debt portion provides a cushion during market falls, making the journey smoother than pure equity.";
  } else {
    riskExplanation = "Low volatility. Capital is mostly protected, but returns are closer to fixed deposits and may barely beat inflation.";
  }

  // Step 7: Action Plan
  const actionPlan = [
    `Set up an automated monthly SIP of ₹${sipAmount.toLocaleString("en-IN")}.`,
    `Ensure you have an emergency fund covering 6 months of expenses (₹${(expenses * 6).toLocaleString("en-IN")}) before starting aggressive investments.`,
    `Review your portfolio performance annually to ensure it's on track to meet your '${goal}' goal.`,
    `Stick to the recommended ${recommendedCategory} category and avoid stopping SIPs during market dips.`
  ];

  return {
    financialHealth: {
      disposableIncome,
      isSipAffordable,
      affordabilityMessage,
      riskCapacity
    },
    categoryValidation: {
      isValid: categoryValid,
      recommendedCategory,
      reason: categoryReason
    },
    strategy: {
      allocation,
      fundTypes
    },
    projections,
    riskExplanation,
    actionPlan
  };
}
