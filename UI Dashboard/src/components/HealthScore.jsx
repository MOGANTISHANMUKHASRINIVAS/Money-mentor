// @ts-nocheck
import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Shield, Building2, TrendingUp, CreditCard, PieChart, Palmtree, Lightbulb } from "lucide-react";
import { RadarChart, ScoreRing, ProgressBar, SectionHeader } from "./shared";
import { calcRetirementCorpus, fmt } from "../utils";

const DIMENSION_ICONS = [Shield, Building2, TrendingUp, CreditCard, PieChart, Palmtree];

const calcDimensions = (form) => {
  const emergency = Math.min(100, (form.emergencyMonths / 6) * 100);
  const insurance = Math.min(100,
    Math.min(50, (form.healthCover / 1000000) * 50) +
    Math.min(50, (form.lifeCover / Math.max(1, form.income * 10)) * 50)
  );
  const investment = Math.min(100, (form.monthlySip / Math.max(1, form.income * 0.2)) * 100);
  const debtHealth = Math.max(0, 100 - (form.monthlyEmi / Math.max(1, form.income)) * 200);
  const taxEff = Math.min(100, (form.investment80c / 150000) * 100);
  const retCorpus = calcRetirementCorpus(form.expenses, Math.max(1, 60 - form.age));
  const retReady = Math.min(100, (form.retirementSavings / Math.max(1, retCorpus)) * 100);
  return [
    { label: "Emergency", score: Math.round(emergency), desc: `${form.emergencyMonths} months buffer`, target: "6+ months", color: "#22c55e" },
    { label: "Insurance", score: Math.round(insurance), desc: `₹${(form.healthCover / 100000).toFixed(0)}L health`, target: "₹10L+ health, 10x life", color: "#3b82f6" },
    { label: "Investments", score: Math.round(investment), desc: `${((form.monthlySip / Math.max(1, form.income)) * 100).toFixed(0)}% savings rate`, target: "≥20% of income", color: "#22c55e" },
    { label: "Debt", score: Math.round(debtHealth), desc: `${((form.monthlyEmi / Math.max(1, form.income)) * 100).toFixed(0)}% EMI ratio`, target: "<40% EMI/income", color: "#f97316" },
    { label: "Tax", score: Math.round(taxEff), desc: `₹${(form.investment80c / 1000).toFixed(0)}k 80C used`, target: "Maximize ₹1.5L 80C", color: "#facc15" },
    { label: "Retirement", score: Math.round(Math.max(0, retReady)), desc: `${Math.round(Math.max(0, retReady))}% corpus ready`, target: "100% funded", color: "#a855f7" },
  ];
};

const FIELDS = [
  { key: "income", label: "Monthly Income (₹)", type: "number", placeholder: "100000" },
  { key: "expenses", label: "Monthly Expenses (₹)", type: "number", placeholder: "60000" },
  { key: "emergencyMonths", label: "Emergency Fund (months of expenses)", type: "number", placeholder: "2" },
  { key: "monthlySip", label: "Monthly SIP / Investments (₹)", type: "number", placeholder: "15000" },
  { key: "healthCover", label: "Health Insurance Cover (₹)", type: "number", placeholder: "500000" },
  { key: "lifeCover", label: "Life Insurance Cover (₹)", type: "number", placeholder: "5000000" },
  { key: "monthlyEmi", label: "Monthly Loan EMIs (₹)", type: "number", placeholder: "20000" },
  { key: "investment80c", label: "Annual 80C Investments (₹)", type: "number", placeholder: "100000" },
  { key: "retirementSavings", label: "Existing Retirement Savings (₹)", type: "number", placeholder: "500000" },
  { key: "age", label: "Your Age", type: "number", placeholder: "30" },
];

export default function HealthScore({ initialData = {} }) {
  const [form, setForm] = useState({
    income: initialData.monthlyIncome || 100000,
    expenses: initialData.monthlyExpenses || 60000,
    emergencyMonths: initialData.currentSavings && initialData.monthlyExpenses
      ? Math.round(Number(initialData.currentSavings) / Math.max(1, Number(initialData.monthlyExpenses)))
      : 2,
    monthlySip: initialData.sipAmount || 15000,
    healthCover: initialData.healthInsuranceCover || 500000,
    lifeCover: initialData.lifeInsuranceCover || 5000000,
    monthlyEmi: 0,
    investment80c: initialData.investment80c || 100000,
    retirementSavings: (Number(initialData.existingMF || 0) + Number(initialData.existingPPF || 0) + Number(initialData.existingEPF || 0)) || 500000,
    age: initialData.age || 30,
  });
  const [scored, setScored] = useState(true);

  const dimensions = calcDimensions(form);
  const overall = Math.round(dimensions.reduce((s, d) => s + d.score, 0) / dimensions.length);
  const overallColor = overall >= 70 ? "#22c55e" : overall >= 45 ? "#facc15" : "#ef4444";
  const overallLabel = overall >= 70 ? "Healthy" : overall >= 45 ? "Moderate" : "Needs Work";

  return (
    <motion.div className="slide-up" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <SectionHeader icon={Heart} title="Money Health Score" subtitle="Get a comprehensive financial wellness score across 6 dimensions" color="#ec4899" />

      <div style={{ display: "grid", gridTemplateColumns: scored ? "1fr 1.5fr" : "1fr", gap: 20 }}>
        {/* Input Form */}
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16, fontSize: 15 }}>Your Financial Snapshot</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {FIELDS.map(({ key, label, placeholder }) => (
              <div key={key}>
                <label>{label}</label>
                <input className="inp" type="number" placeholder={placeholder} value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: +e.target.value || 0 }))} />
              </div>
            ))}
          </div>
          <button className="btn-red" style={{ marginTop: 16 }} onClick={() => setScored(true)}>
            Calculate My Score →
          </button>
        </div>

        {/* Results */}
        {scored && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Overall Score */}
            <div className="card" style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <ScoreRing score={overall} size={130} />
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: overallColor }}>{overall}</span>
                  <span style={{ fontSize: 10, color: "var(--text-muted)" }}>/ 100</span>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 22, fontWeight: 700 }}>Overall Score</span>
                  <span className={overall >= 70 ? "tag-green" : overall >= 45 ? "tag-yellow" : "tag-red"}>{overallLabel}</span>
                </div>
                <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>
                  {overall >= 70
                    ? "Great financial health! Focus on optimizing tax efficiency and boosting retirement readiness."
                    : overall >= 45
                    ? "Solid foundation, but gaps in key areas. Prioritize your weakest dimensions first."
                    : "Significant gaps detected. Start with emergency fund and insurance coverage immediately."}
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <RadarChart dimensions={dimensions} size={160} />
                </div>
              </div>
            </div>

            {/* 6 Dimension Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {dimensions.map((d, i) => {
                const DimIcon = DIMENSION_ICONS[i];
                return (
                  <motion.div
                    key={i} className="card" style={{ padding: 14, borderColor: `${d.color}20` }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.08 }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <DimIcon size={18} color={d.color} strokeWidth={1.8} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{d.label}</span>
                      </div>
                      <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 20, fontWeight: 700, color: d.score >= 70 ? "#22c55e" : d.score >= 45 ? "#facc15" : "#ef4444" }}>{d.score}</span>
                    </div>
                    <ProgressBar value={d.score} color={d.score >= 70 ? "#22c55e" : d.score >= 45 ? "#facc15" : "#ef4444"} />
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{d.desc}</span>
                      <span style={{ fontSize: 10, color: "var(--text-muted)" }}>Target: {d.target}</span>
                    </div>
                    {d.score < 70 && (
                      <div style={{ marginTop: 8, padding: "6px 10px", background: "rgba(99,102,241,0.06)", borderRadius: 8, fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "flex-start", gap: 6 }}>
                        <Lightbulb size={14} color="#6366F1" style={{ flexShrink: 0, marginTop: 1 }} />
                        <span>
                          {d.label === "Emergency" && "Build emergency fund: save " + fmt(Math.max(0, form.expenses * (6 - form.emergencyMonths))) + " more"}
                          {d.label === "Insurance" && "Upgrade health cover to ₹10L minimum via group/individual plan"}
                          {d.label === "Investments" && "Increase SIP by " + fmt(Math.max(0, form.income * 0.2 - form.monthlySip)) + "/mo to hit 20% savings rate"}
                          {d.label === "Debt" && "Your EMI ratio is high — avoid new loans and pay down debt aggressively"}
                          {d.label === "Tax" && "Invest " + fmt(Math.max(0, 150000 - form.investment80c)) + " more in ELSS/PPF to max 80C"}
                          {d.label === "Retirement" && "You're behind on retirement — increase equity SIP immediately"}
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
