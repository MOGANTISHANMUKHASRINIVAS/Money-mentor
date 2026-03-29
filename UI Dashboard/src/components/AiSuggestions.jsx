// @ts-nocheck
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Bot, TrendingUp, Shield, BarChart3, Lightbulb, CheckCircle,
  AlertTriangle, Target, Flame, Wallet, ArrowRight, Star,
} from "lucide-react";
import { calcSIP, calcRetirementCorpus, calcOldTax, calcNewTax, fmt } from "../utils";

// ─── Stock universe by risk profile ─────────────────────────────────────────
const STOCK_UNIVERSE = {
  Conservative: [
    { symbol: "HDFCBANK.NS", name: "HDFC Bank", sector: "BFSI", reason: "Consistent dividend payer, low volatility, strong balance sheet" },
    { symbol: "ITC.NS", name: "ITC Ltd", sector: "FMCG", reason: "High dividend yield, defensive sector, stable cash flows" },
    { symbol: "NESTLEIND.NS", name: "Nestle India", sector: "FMCG", reason: "Recession-proof consumer brand, consistent earnings growth" },
    { symbol: "POWERGRID.NS", name: "Power Grid Corp", sector: "Utilities", reason: "Government-backed, regulated returns, high dividend" },
    { symbol: "COALINDIA.NS", name: "Coal India", sector: "Energy", reason: "High dividend yield, monopoly position, low debt" },
  ],
  Moderate: [
    { symbol: "RELIANCE.NS", name: "Reliance Industries", sector: "Conglomerate", reason: "Diversified across energy, retail, telecom — strong growth runway" },
    { symbol: "INFY.NS", name: "Infosys", sector: "IT", reason: "Global IT leader, consistent buybacks, strong FCF generation" },
    { symbol: "ICICIBANK.NS", name: "ICICI Bank", sector: "BFSI", reason: "Best-in-class retail bank, improving ROE, digital leadership" },
    { symbol: "BAJFINANCE.NS", name: "Bajaj Finance", sector: "NBFC", reason: "Consumer lending leader, high growth, premium valuation justified" },
    { symbol: "ASIANPAINT.NS", name: "Asian Paints", sector: "Consumer", reason: "Market leader in paints, pricing power, rural expansion" },
    { symbol: "TITAN.NS", name: "Titan Company", sector: "Consumer", reason: "Jewellery + watches, aspirational brand, strong store expansion" },
  ],
  Aggressive: [
    { symbol: "TATAPOWER.NS", name: "Tata Power", sector: "Renewables", reason: "Clean energy transition play, massive capex pipeline" },
    { symbol: "ZOMATO.NS", name: "Zomato", sector: "Tech", reason: "Food delivery + quick commerce, path to profitability clear" },
    { symbol: "POLYCAB.NS", name: "Polycab India", sector: "Electricals", reason: "Infrastructure boom beneficiary, strong order book" },
    { symbol: "DIXON.NS", name: "Dixon Technologies", sector: "Electronics", reason: "PLI scheme beneficiary, electronics manufacturing growth" },
    { symbol: "IRFC.NS", name: "IRFC", sector: "Finance", reason: "Railway financing arm, government-backed, high growth" },
    { symbol: "CDSL.NS", name: "CDSL", sector: "Capital Markets", reason: "Demat account growth story, monopoly-like position" },
  ],
  "Very Aggressive": [
    { symbol: "SUZLON.NS", name: "Suzlon Energy", sector: "Wind Energy", reason: "Turnaround story, wind energy boom, debt-free now" },
    { symbol: "RAILTEL.NS", name: "RailTel Corp", sector: "Telecom", reason: "Railway telecom infra, data center expansion" },
    { symbol: "RVNL.NS", name: "RVNL", sector: "Infrastructure", reason: "Railway infra capex, strong order book, government push" },
    { symbol: "KAYNES.NS", name: "Kaynes Technology", sector: "Electronics", reason: "IoT + electronics manufacturing, high growth niche" },
    { symbol: "IDEAFORGE.NS", name: "ideaForge Tech", sector: "Drones", reason: "Defence drone leader, Make in India beneficiary" },
  ],
};

// ─── SIP fund recommendations by risk + goal ────────────────────────────────
const SIP_FUNDS = {
  Conservative: [
    { name: "HDFC Short Duration Fund", category: "Debt", risk: "Low", returns: "7–8%", lock: "None", reason: "Capital preservation with better-than-FD returns" },
    { name: "SBI Balanced Advantage Fund", category: "Hybrid", risk: "Low-Med", returns: "10–12%", lock: "None", reason: "Dynamic equity-debt allocation, lower volatility" },
    { name: "Mirae Asset Large Cap Fund", category: "Large Cap", risk: "Medium", returns: "12–14%", lock: "None", reason: "Blue-chip exposure, consistent outperformer" },
  ],
  Moderate: [
    { name: "Parag Parikh Flexi Cap Fund", category: "Flexi Cap", risk: "Medium", returns: "14–16%", lock: "None", reason: "International diversification + value investing, low overlap" },
    { name: "Mirae Asset Large Cap Fund", category: "Large Cap", risk: "Medium", returns: "12–14%", lock: "None", reason: "Consistent large-cap alpha, low expense ratio" },
    { name: "Axis Midcap Fund", category: "Mid Cap", risk: "Med-High", returns: "15–18%", lock: "None", reason: "Quality mid-cap picks, strong long-term track record" },
    { name: "Quant ELSS Tax Saver", category: "ELSS", risk: "High", returns: "16–20%", lock: "3 yrs", reason: "Tax saving + high returns, 80C benefit" },
  ],
  Aggressive: [
    { name: "Nippon India Small Cap Fund", category: "Small Cap", risk: "High", returns: "18–22%", lock: "None", reason: "High growth small-cap exposure for long horizons" },
    { name: "Quant Mid Cap Fund", category: "Mid Cap", risk: "High", returns: "18–22%", lock: "None", reason: "Momentum-based mid-cap strategy, high alpha" },
    { name: "Parag Parikh Flexi Cap Fund", category: "Flexi Cap", risk: "Medium", returns: "14–16%", lock: "None", reason: "Core holding for stability in aggressive portfolio" },
    { name: "Motilal Oswal Nasdaq 100 FOF", category: "International", risk: "High", returns: "15–20%", lock: "None", reason: "US tech exposure, currency diversification" },
    { name: "Quant ELSS Tax Saver", category: "ELSS", risk: "High", returns: "16–20%", lock: "3 yrs", reason: "Tax saving + aggressive growth" },
  ],
  "Very Aggressive": [
    { name: "Nippon India Small Cap Fund", category: "Small Cap", risk: "Very High", returns: "20–25%", lock: "None", reason: "Maximum growth potential for 10+ year horizon" },
    { name: "Quant Small Cap Fund", category: "Small Cap", risk: "Very High", returns: "22–28%", lock: "None", reason: "Highest return potential, high volatility" },
    { name: "Tata Digital India Fund", category: "Sectoral", risk: "Very High", returns: "18–25%", lock: "None", reason: "India's digital economy growth play" },
    { name: "Motilal Oswal Nasdaq 100 FOF", category: "International", risk: "High", returns: "15–20%", lock: "None", reason: "Global tech diversification" },
  ],
};

// ─── Insurance recommendations ───────────────────────────────────────────────
function getInsuranceRecs(fp) {
  const income = Number(fp.monthlyIncome || 0) * 12;
  const age = Number(fp.age || 30);
  const dependents = Number(fp.dependents || 0);
  const currentLife = Number(fp.lifeInsuranceCover || 0);
  const currentHealth = Number(fp.healthInsuranceCover || 0);
  const hasTerm = fp.hasTerm === "Yes";

  const recommendedLife = income * 15;
  const recommendedHealth = dependents > 0 ? 1000000 : 500000;
  const lifeGap = Math.max(0, recommendedLife - currentLife);
  const healthGap = Math.max(0, recommendedHealth - currentHealth);

  const recs = [];

  if (!hasTerm || lifeGap > 0) {
    recs.push({
      type: "Term Life Insurance",
      priority: "Critical",
      color: "#ef4444",
      icon: Shield,
      current: fmt(currentLife),
      recommended: fmt(recommendedLife),
      gap: lifeGap > 0 ? fmt(lifeGap) : null,
      action: `Buy a ₹${(recommendedLife / 10000000).toFixed(1)}Cr term plan. At age ${age}, premium is ~₹${Math.round(recommendedLife * 0.0004 / 12).toLocaleString("en-IN")}/mo`,
      reason: `15x annual income rule. With ${dependents} dependent(s), your family needs ${fmt(recommendedLife)} coverage.`,
    });
  }

  if (healthGap > 0) {
    recs.push({
      type: "Health Insurance",
      priority: healthGap > 500000 ? "High" : "Medium",
      color: "#f97316",
      icon: Shield,
      current: fmt(currentHealth),
      recommended: fmt(recommendedHealth),
      gap: fmt(healthGap),
      action: `Upgrade to ₹${(recommendedHealth / 100000).toFixed(0)}L family floater. Top-up plan is cost-effective.`,
      reason: `Medical inflation is 14%/yr. Your current cover of ${fmt(currentHealth)} may be insufficient for hospitalisation.`,
    });
  }

  if (age < 40 && !fp.hasCI) {
    recs.push({
      type: "Critical Illness Cover",
      priority: "Medium",
      color: "#a855f7",
      icon: Shield,
      current: "None",
      recommended: "₹25–50L",
      gap: null,
      action: "Add a ₹25L critical illness rider or standalone plan. Premium is low at your age.",
      reason: "Cancer, heart attack, stroke — CI cover pays lump sum on diagnosis, protecting your savings.",
    });
  }

  if (income > 1200000 && !fp.hasDisability) {
    recs.push({
      type: "Income Protection / Disability",
      priority: "Low",
      color: "#3b82f6",
      icon: Shield,
      current: "None",
      recommended: "60–70% of income",
      gap: null,
      action: "Consider a group disability plan through employer or standalone income protection policy.",
      reason: "Protects your earning capacity — the most valuable asset you have.",
    });
  }

  return recs;
}

// ─── SIP allocation split ────────────────────────────────────────────────────
function getSIPAllocation(fp, totalSIP) {
  const risk = fp.riskTolerance || "Moderate";
  const age = Number(fp.age || 30);
  const yearsToRetire = Math.max(1, Number(fp.targetRetireAge || 60) - age);
  const goal = fp.primaryGoal || "";

  // Equity % = 100 - age, capped
  const equityPct = Math.min(80, Math.max(30, 100 - age));
  const debtPct = Math.max(10, 100 - equityPct - 10);
  const goldPct = 10;

  const alloc = [
    { label: "Equity MF", pct: equityPct, amount: totalSIP * equityPct / 100, color: "#22c55e" },
    { label: "Debt / Hybrid", pct: debtPct, amount: totalSIP * debtPct / 100, color: "#3b82f6" },
    { label: "Gold / REITs", pct: goldPct, amount: totalSIP * goldPct / 100, color: "#facc15" },
  ];

  // ELSS if tax saving needed
  const elssNeeded = Math.max(0, 150000 - Number(fp.investment80c || 0));
  const elssMonthly = Math.min(alloc[0].amount, elssNeeded / 12);

  return { alloc, elssMonthly, equityPct, debtPct };
}

// ─── Main component ──────────────────────────────────────────────────────────
export default function AiSuggestions({ fp = {} }) {
  const age = Number(fp.age || 30);
  const monthlyIncome = Number(fp.monthlyIncome || 0);
  const monthlyExpenses = Number(fp.monthlyExpenses || 0);
  const monthlySurplus = monthlyIncome - monthlyExpenses;
  const risk = fp.riskTolerance || "Moderate";
  const yearsToRetire = Math.max(1, Number(fp.targetRetireAge || 60) - age);
  const desiredCorpus = Number(fp.desiredMonthlyCorpus || monthlyExpenses);
  const totalPortfolio = Number(fp.existingMF || 0) + Number(fp.existingPPF || 0) + Number(fp.existingEPF || 0);

  // Calculations
  const corpus = calcRetirementCorpus(desiredCorpus, yearsToRetire, Number(fp.inflationRate || 6) / 100);
  const sipNeeded = calcSIP(corpus, yearsToRetire);
  const sipAffordable = Math.min(sipNeeded, monthlySurplus * 0.6);
  const tax = { salary: Number(fp.baseSalary || 0), hra80: Number(fp.hra || 0), investment80c: Number(fp.investment80c || 0), nps: Number(fp.nps80ccd || 0), homeLoanInterest: Number(fp.homeLoanInterest || 0), section80D: Number(fp.section80D || 0) };
  const oldTax = calcOldTax(tax);
  const newTax = calcNewTax(tax);
  const bestRegime = oldTax.tax <= newTax.tax ? "Old" : "New";
  const taxSaving = Math.abs(oldTax.tax - newTax.tax);
  const elssGap = Math.max(0, 150000 - Number(fp.investment80c || 0));
  const { alloc, elssMonthly } = getSIPAllocation(fp, sipAffordable);

  // Stock picks
  const riskKey = ["Conservative", "Moderate", "Aggressive", "Very Aggressive"].includes(risk) ? risk : "Moderate";
  const stockPicks = STOCK_UNIVERSE[riskKey] || STOCK_UNIVERSE.Moderate;
  const sipFunds = SIP_FUNDS[riskKey] || SIP_FUNDS.Moderate;
  const insuranceRecs = useMemo(() => getInsuranceRecs(fp), [fp]);

  // Emergency fund check
  const emergencyNeeded = monthlyExpenses * 6;
  const currentSavings = Number(fp.currentSavings || 0);
  const emergencyGap = Math.max(0, emergencyNeeded - currentSavings);

  const sectionStyle = {
    background: "rgba(10,10,10,0.85)", backdropFilter: "blur(16px)",
    border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "24px 28px",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Bot size={22} color="#6366f1" />
        </div>
        <div>
          <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 18 }}>AI Financial Suggestions</p>
          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Personalised based on your {Object.keys(fp).filter(k => fp[k]).length} profile data points</p>
        </div>
      </div>

      {/* ── Summary snapshot ── */}
      <div style={{ ...sectionStyle, background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(99,102,241,0.03))", borderColor: "rgba(99,102,241,0.2)" }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: "#818cf8", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <Star size={15} /> Profile Summary & Key Numbers
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { label: "Monthly Surplus", value: fmt(monthlySurplus), color: monthlySurplus > 0 ? "#22c55e" : "#ef4444" },
            { label: "FIRE Corpus Needed", value: fmt(corpus), color: "#f97316" },
            { label: "SIP Required", value: `${fmt(sipNeeded)}/mo`, color: "#dc2626" },
            { label: "Years to Retire", value: `${yearsToRetire} yrs`, color: "#facc15" },
            { label: "Existing Portfolio", value: fmt(totalPortfolio), color: "#22c55e" },
            { label: "Tax Regime", value: `${bestRegime} saves ${fmt(taxSaving)}`, color: "#facc15" },
            { label: "Emergency Fund", value: emergencyGap > 0 ? `Gap: ${fmt(emergencyGap)}` : "Adequate ✓", color: emergencyGap > 0 ? "#ef4444" : "#22c55e" },
            { label: "Risk Profile", value: risk, color: "#a855f7" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "10px 14px" }}>
              <p style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 4 }}>{label}</p>
              <p style={{ fontSize: 13, fontWeight: 700, color }}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── SIP Plan ── */}
      <div style={sectionStyle}>
        <p style={{ fontSize: 14, fontWeight: 700, color: "#22c55e", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <BarChart3 size={16} /> Recommended SIP Plan — {fmt(sipAffordable)}/month
        </p>

        {/* Allocation split */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
          {alloc.map((a, i) => (
            <div key={i} style={{ background: `${a.color}10`, border: `1px solid ${a.color}25`, borderRadius: 12, padding: "12px 16px" }}>
              <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>{a.label}</p>
              <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 18, fontWeight: 800, color: a.color }}>{fmt(a.amount)}/mo</p>
              <p style={{ fontSize: 11, color: a.color }}>{a.pct}% allocation</p>
            </div>
          ))}
        </div>

        {/* Fund picks */}
        <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 10 }}>Recommended Funds ({risk} profile)</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {sipFunds.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(34,197,94,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, color: "#22c55e" }}>{i + 1}</div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{f.name}</p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)" }}>{f.reason}</p>
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
                <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "rgba(34,197,94,0.1)", color: "#4ade80", fontWeight: 600 }}>{f.returns}</span>
                <p style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 3 }}>{f.category} · {f.risk} risk</p>
              </div>
            </motion.div>
          ))}
        </div>

        {elssGap > 0 && (
          <div style={{ marginTop: 14, padding: "12px 16px", background: "rgba(250,204,21,0.06)", border: "1px solid rgba(250,204,21,0.2)", borderRadius: 12, display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Lightbulb size={15} color="#facc15" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>
              <b style={{ color: "#facc15" }}>Tax tip:</b> Invest {fmt(elssGap)} more in ELSS to max your 80C limit. That's {fmt(elssMonthly)}/mo via SIP — saves ~{fmt(elssGap * 0.3)} in tax.
            </p>
          </div>
        )}
      </div>

      {/* ── Stock Picks ── */}
      <div style={sectionStyle}>
        <p style={{ fontSize: 14, fontWeight: 700, color: "#f97316", marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
          <TrendingUp size={16} /> Stock Picks for {risk} Investors
        </p>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>
          Based on your {risk.toLowerCase()} risk profile and {yearsToRetire}-year horizon. Not financial advice — do your own research.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {stockPicks.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              style={{ padding: "14px 16px", background: "rgba(249,115,22,0.05)", border: "1px solid rgba(249,115,22,0.15)", borderRadius: 14 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)" }}>{s.name}</p>
                <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(249,115,22,0.12)", color: "#fb923c" }}>{s.sector}</span>
              </div>
              <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.5 }}>{s.reason}</p>
              <p style={{ fontSize: 10, color: "rgba(249,115,22,0.6)", marginTop: 6, fontFamily: "monospace" }}>{s.symbol}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Insurance ── */}
      <div style={sectionStyle}>
        <p style={{ fontSize: 14, fontWeight: 700, color: "#a855f7", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <Shield size={16} /> Insurance Gap Analysis & Recommendations
        </p>
        {insuranceRecs.length === 0 ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", background: "rgba(34,197,94,0.06)", borderRadius: 12, border: "1px solid rgba(34,197,94,0.2)" }}>
            <CheckCircle size={18} color="#22c55e" />
            <p style={{ fontSize: 13, color: "#4ade80" }}>Your insurance coverage looks adequate. Review annually.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {insuranceRecs.map((r, i) => {
              const Icon = r.icon;
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                  style={{ padding: "16px 18px", background: `${r.color}06`, border: `1px solid ${r.color}20`, borderRadius: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Icon size={18} color={r.color} />
                      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)" }}>{r.type}</p>
                    </div>
                    <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20, background: `${r.color}15`, color: r.color, fontWeight: 700 }}>{r.priority}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                    <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "6px 10px" }}>
                      <p style={{ fontSize: 10, color: "var(--text-muted)" }}>Current</p>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#ef4444" }}>{r.current}</p>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "6px 10px" }}>
                      <p style={{ fontSize: 10, color: "var(--text-muted)" }}>Recommended</p>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#22c55e" }}>{r.recommended}</p>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 6 }}>{r.reason}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: r.color, fontWeight: 600 }}>
                    <ArrowRight size={13} /> {r.action}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Priority action list ── */}
      <div style={{ ...sectionStyle, borderColor: "rgba(220,38,38,0.2)" }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: "#f87171", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <Target size={16} /> Your Priority Action Plan
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            emergencyGap > 0 && { priority: 1, color: "#ef4444", text: `Build emergency fund — save ${fmt(emergencyGap)} more (${Math.ceil(emergencyGap / Math.max(1, monthlySurplus))} months at current surplus)`, icon: AlertTriangle },
            insuranceRecs.find(r => r.priority === "Critical") && { priority: 2, color: "#ef4444", text: `Get term life insurance — ${fmt(Number(fp.monthlyIncome || 0) * 12 * 15)} cover`, icon: Shield },
            sipNeeded > monthlySurplus * 0.6 && { priority: 3, color: "#f97316", text: `Increase income or reduce expenses — SIP gap of ${fmt(sipNeeded - sipAffordable)}/mo`, icon: Flame },
            elssGap > 0 && { priority: 4, color: "#facc15", text: `Invest ${fmt(elssGap)} in ELSS to max 80C — saves ${fmt(elssGap * 0.3)} in tax`, icon: Wallet },
            { priority: 5, color: "#22c55e", text: `Start SIP of ${fmt(sipAffordable)}/mo across ${sipFunds.length} recommended funds`, icon: BarChart3 },
            { priority: 6, color: "#3b82f6", text: `Switch to ${bestRegime} tax regime — saves ${fmt(taxSaving)}/year`, icon: TrendingUp },
          ].filter(Boolean).map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 14px", background: `${item.color}06`, borderRadius: 10, border: `1px solid ${item.color}15` }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: `${item.color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={13} color={item.color} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: item.color, minWidth: 16 }}>{item.priority}.</span>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>{item.text}</span>
                </div>
              </div>
            );
          })}
        </div>
        <p style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 14, textAlign: "center" }}>
          AI guidance only — not SEBI-registered financial advice. Consult a certified financial planner before investing.
        </p>
      </div>
    </motion.div>
  );
}
