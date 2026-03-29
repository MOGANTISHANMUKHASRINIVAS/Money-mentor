export const MOCK_MF_PORTFOLIO = [];

export const LIFE_EVENTS = [
  { id: "bonus", title: "Received a Bonus", desc: "Optimize your windfall for maximum impact", color: "#facc15", glow: "rgba(250,204,21,0.3)" },
  { id: "inheritance", title: "Received Inheritance", desc: "Handle large one-time wealth the right way", color: "#a855f7", glow: "rgba(168,85,247,0.3)" },
  { id: "marriage", title: "Getting Married", desc: "Merge finances smartly with your partner", color: "#ec4899", glow: "rgba(236,72,153,0.3)" },
  { id: "baby", title: "New Baby Arriving", desc: "Plan for education, insurance & future", color: "#22c55e", glow: "rgba(34,197,94,0.3)" },
  { id: "jobchange", title: "Switched Jobs", desc: "PF transfer, hike deployment strategy", color: "#3b82f6", glow: "rgba(59,130,246,0.3)" },
  { id: "home", title: "Buying a Home", desc: "Down payment, EMI impact, tax benefits", color: "#ef4444", glow: "rgba(239,68,68,0.3)" },
];

export const EVENT_ADVICE = {
  bonus: {
    strategy: [
      { pct: 30, label: "Emergency Fund", color: "#22c55e", reason: "Top up to 6 months of expenses first" },
      { pct: 20, label: "Debt Prepayment", color: "#ef4444", reason: "Clear high-interest debt (>8%) immediately" },
      { pct: 40, label: "Investments", color: "#3b82f6", reason: "Lump sum SIP in equity (3–5 year horizon)" },
      { pct: 10, label: "Lifestyle / Reward", color: "#facc15", reason: "Guilt-free 10% for yourself" },
    ],
    checklist: ["Calculate total bonus post-TDS deduction","Check if loans have foreclosure penalty","Place lump sum investment on market dips","Update SIP amounts for next FY","Revisit insurance coverage with higher networth"],
  },
  inheritance: {
    strategy: [
      { pct: 20, label: "Liquid FD / Liquid Fund", color: "#22c55e", reason: "Park first while deciding allocation" },
      { pct: 40, label: "Equity MF (STP)", color: "#3b82f6", reason: "Systematic Transfer Plan over 12 months" },
      { pct: 25, label: "Debt / Bonds", color: "#facc15", reason: "Stability and predictable income" },
      { pct: 15, label: "Real Estate / Gold", color: "#a855f7", reason: "Diversification into alternative assets" },
    ],
    checklist: ["Consult CA for inheritance tax implications","Get legal heir certificate if required","Don't make rushed investment decisions","Diversity across 4–5 asset classes","Update nominee details on all investments"],
  },
  marriage: {
    strategy: [
      { pct: 35, label: "Joint Emergency Fund", color: "#22c55e", reason: "Build 6 months of combined household expenses" },
      { pct: 30, label: "Joint SIP / Equity", color: "#3b82f6", reason: "Long-term wealth creation together" },
      { pct: 20, label: "Insurance (Health + Life)", color: "#ec4899", reason: "Upgrade health cover, add term plan" },
      { pct: 15, label: "Home Down Payment", color: "#facc15", reason: "SIP for 3–5 year home purchase goal" },
    ],
    checklist: ["Open joint savings account for household expenses","Review HRA — higher earner should usually claim","Get a family floater health insurance plan","Buy term insurance (10–15x annual income each)","Set up a joint investment portfolio / DEMAT"],
  },
  baby: {
    strategy: [
      { pct: 25, label: "Child Education Fund", color: "#22c55e", reason: "₹25–50L needed in 18 years — start now" },
      { pct: 25, label: "Child Insurance Plan", color: "#3b82f6", reason: "Term + child plan for financial security" },
      { pct: 30, label: "Emergency Fund Top-Up", color: "#facc15", reason: "Expenses will rise — needs 9-month buffer" },
      { pct: 20, label: "Existing SIPs", color: "#a855f7", reason: "Continue retirement savings, don't pause" },
    ],
    checklist: ["Start child Sukanya Samriddhi (girl) or PPF immediately","Open child's DEMAT / MF folio in parent's name","Upgrade health insurance to family floater","Increase life cover to 20x annual income","Plan for maternity/paternity income gap"],
  },
  jobchange: {
    strategy: [
      { pct: 40, label: "PF Transfer / Investment", color: "#22c55e", reason: "Don't withdraw EPF — transfer to new employer" },
      { pct: 30, label: "Increased SIP from hike", color: "#3b82f6", reason: "Invest 50% of salary increase immediately" },
      { pct: 20, label: "Skills / Emergency", color: "#facc15", reason: "Strengthen emergency fund for notice period risk" },
      { pct: 10, label: "Tax-saving top-up", color: "#ef4444", reason: "New job may change tax regime benefit" },
    ],
    checklist: ["Submit Form 13 for EPF transfer (do NOT withdraw)","Check new employer ESOP / RSU vesting schedule","Recalculate tax liability with new salary structure","Review health insurance — old coverage may lapse","Update investment nominations with employer"],
  },
  home: {
    strategy: [
      { pct: 50, label: "Down Payment (20%+ of value)", color: "#22c55e", reason: "Higher down payment = lower EMI burden" },
      { pct: 20, label: "Registration / Stamp Duty", color: "#ef4444", reason: "Budget 6–8% of property value extra" },
      { pct: 20, label: "Emergency Fund", color: "#3b82f6", reason: "Keep 6 months expenses liquid post-purchase" },
      { pct: 10, label: "Interior / Moving", color: "#facc15", reason: "Avoid personal loans for furnishing" },
    ],
    checklist: ["EMI should be ≤40% of monthly take-home","Claim 80C on principal + Sec 24 on interest","Check PMAY subsidy eligibility if first home","Buy home insurance and term insurance","Don't liquidate retirement investments for down payment"],
  },
};
