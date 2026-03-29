// @ts-nocheck
import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Landmark, CreditCard, Clock, BarChart3, Palmtree, Home, GraduationCap, Shield, Target, Lightbulb, Check } from "lucide-react";
import { BarChart, DonutChart, ProgressBar, SectionHeader } from "./shared";
import { calcSIP, calcFV, calcRetirementCorpus, fmt } from "../utils";

const GOALS_TEMPLATE = [
  { id: 1, name: "Retirement", icon: Palmtree, years: 20, target: 50000000, color: "#ef4444", enabled: true },
  { id: 2, name: "Home Purchase", icon: Home, years: 7, target: 5000000, color: "#3b82f6", enabled: true },
  { id: 3, name: "Child Education", icon: GraduationCap, years: 15, target: 3000000, color: "#facc15", enabled: false },
  { id: 4, name: "Emergency Fund", icon: Shield, years: 1, target: 300000, color: "#22c55e", enabled: true },
];

export default function FirePlanner({ initialData = {} }) {
  const [fire, setFire] = useState({
    age: initialData.age || "",
    retireAge: initialData.targetRetireAge || "",
    expenses: initialData.monthlyExpenses || "",
    savings: initialData.sipAmount || "",
  });
  const [goals, setGoals] = useState(GOALS_TEMPLATE);
  const [insuranceData, setInsuranceData] = useState({
    currentLife: initialData.lifeInsuranceCover || "",
    currentHealth: initialData.healthInsuranceCover || "",
  });

  const currentAge = fire.age || 0;
  const retireAge = fire.retireAge || 0;
  const expenses = fire.expenses || 0;
  const savings = fire.savings || 0;

  const yearsToRetire = Math.max(1, retireAge - currentAge);
  const corpus = calcRetirementCorpus(expenses, yearsToRetire);
  const sip = calcSIP(corpus, yearsToRetire);
  const equity = Math.max(20, 100 - currentAge);
  const debt = Math.max(0, 100 - equity);
  const sipGap = Math.max(0, sip - savings);

  const annualIncome = savings * 12 * 3;
  const recommendedLife = annualIncome * 15;
  const recommendedHealth = 1000000;
  const lifeGap = Math.max(0, recommendedLife - (insuranceData.currentLife || 0));
  const healthGap = Math.max(0, recommendedHealth - (insuranceData.currentHealth || 0));

  const enabledGoals = goals.filter(g => g.enabled);
  const totalGoalSip = enabledGoals.reduce((sum, g) => sum + calcSIP(g.target, Math.max(1, g.years)), 0);

  const milestones = [1, 3, 5, 10, yearsToRetire].filter((v, i, a) => a.indexOf(v) === i && v <= yearsToRetire);

  const METRIC_ICONS = [Landmark, CreditCard, Clock, BarChart3];

  return (
    <motion.div className="slide-up" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <SectionHeader icon={Flame} title="FIRE Planner" subtitle="Financial Independence, Retire Early — personalized month-by-month roadmap" color="#f97316" />

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20, marginBottom: 20 }}>
        {/* Sliders */}
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16, fontSize: 14 }}>Your Numbers</h3>
          {[
            { key: "age", label: "Current Age", min: 18, max: 55, unit: "yrs" },
            { key: "retireAge", label: "Target Retirement Age", min: 30, max: 65, unit: "yrs" },
            { key: "expenses", label: "Monthly Expenses", min: 10000, max: 300000, step: 5000 },
            { key: "savings", label: "Monthly Savings", min: 1000, max: 150000, step: 1000 },
          ].map(({ key, label, min, max, step = 1, unit }) => (
            <div key={key} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <label style={{ margin: 0 }}>{label}</label>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#f97316" }}>
                  {unit ? `${fire[key]} ${unit}` : fmt(fire[key])}
                </span>
              </div>
              <input type="range" className="range-slider" min={min} max={max} step={step}
                value={fire[key] || min} onChange={e => setFire(p => ({ ...p, [key]: +e.target.value }))} />
            </div>
          ))}

          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 14, marginTop: 4 }}>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>Insurance Coverage</p>
            {[
              { key: "currentLife", label: "Life Cover (₹)" },
              { key: "currentHealth", label: "Health Cover (₹)" },
            ].map(({ key, label }) => (
              <div key={key} style={{ marginBottom: 10 }}>
                <label>{label}</label>
                <input className="inp" type="number" placeholder="Enter coverage" value={insuranceData[key]}
                  onChange={e => setInsuranceData(p => ({ ...p, [key]: e.target.value === "" ? "" : Number(e.target.value) }))} />
              </div>
            ))}
          </div>
        </div>

        {/* Results */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              { label: "Corpus Required", value: fmt(corpus), color: "#6366F1", iconIdx: 0 },
              { label: "Monthly SIP Needed", value: fmt(sip), color: "#f97316", iconIdx: 1 },
              { label: "Years to FIRE", value: `${yearsToRetire} yrs`, color: "#22c55e", iconIdx: 2 },
              { label: "SIP Gap", value: sipGap > 0 ? fmt(sipGap) : "On Track", color: sipGap > 0 ? "#ef4444" : "#22c55e", iconIdx: 3 },
            ].map((r, i) => {
              const MetricIcon = METRIC_ICONS[r.iconIdx];
              return (
                <motion.div key={i} className="card" style={{ padding: 14, borderColor: `${r.color}20` }}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  <MetricIcon size={20} color={r.color} strokeWidth={1.6} />
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>{r.label}</p>
                  <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 17, fontWeight: 700, color: r.color, marginTop: 3 }}>{r.value}</p>
                </motion.div>
              );
            })}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>Asset Allocation</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <DonutChart segments={[{ pct: equity, color: "#22c55e" }, { pct: debt - 5, color: "#3b82f6" }, { pct: 5, color: "#facc15" }]} size={100} />
                <div style={{ flex: 1 }}>
                  {[{ label: "Equity", pct: equity, color: "#22c55e" }, { label: "Debt", pct: debt - 5, color: "#3b82f6" }, { label: "Gold/REITs", pct: 5, color: "#facc15" }].map((s, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{s.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: s.color }}>{s.pct}%</span>
                      </div>
                      <ProgressBar value={s.pct} color={s.color} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: 4, fontSize: 14 }}>Corpus Growth Projection</h3>
              <BarChart
                data={milestones.map(y => ({ label: `Yr ${y}`, label2: fmt(calcFV(savings, y)), value: calcFV(savings, y) }))}
                colors={["#3b82f6", "#22c55e", "#f97316", "#6366F1", "#a855f7"]}
              />
            </div>
          </div>

          {/* Insurance Gap */}
          <div className="card" style={{ borderColor: (lifeGap > 0 || healthGap > 0) ? "rgba(239,68,68,0.2)" : "rgba(34,197,94,0.2)" }}>
            <h3 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <Shield size={18} color="#6366F1" strokeWidth={1.8} /> Insurance Gap Analysis
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[
                { label: "Life Insurance", current: insuranceData.currentLife, required: recommendedLife, color: "#3b82f6" },
                { label: "Health Insurance", current: insuranceData.currentHealth, required: recommendedHealth, color: "#22c55e" },
              ].map((ins, i) => {
                const gap = Math.max(0, ins.required - ins.current);
                const pct = Math.min(100, (ins.current / ins.required) * 100);
                return (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{ins.label}</span>
                      <span className={gap > 0 ? "tag-red" : "tag-green"}>{gap > 0 ? `Gap: ${fmt(gap)}` : <><Check size={12} /> Adequate</>}</span>
                    </div>
                    <ProgressBar value={pct} color={pct >= 100 ? "#22c55e" : pct >= 50 ? "#facc15" : "#ef4444"} />
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Current: {fmt(ins.current || 0)}</span>
                      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Recommended: {fmt(ins.required)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FIRE Insight */}
          <div style={{ background: "rgba(249,115,22,0.05)", border: "1px solid rgba(249,115,22,0.15)", borderRadius: 12, padding: 14 }}>
            <p style={{ fontSize: 12, color: "#f97316", fontWeight: 600, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
              <Lightbulb size={14} /> FIRE Insight
            </p>
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.7 }}>
              {sipGap > 0
                ? `You need ${fmt(sip)}/mo but save ${fmt(savings)}/mo — a gap of ${fmt(sipGap)}. Consider increasing SIP by ${fmt(sipGap / 3)}/mo every quarter. With ${equity}% equity allocation at age ${currentAge}, you're positioned for growth.`
                : `Great! Your savings of ${fmt(savings)}/mo exceed the required SIP. You're on track for FIRE at age ${retireAge}. Consider increasing equity allocation or adding tax-saving investments.`}
            </p>
          </div>
        </div>
      </div>

      {/* Goals Section */}
      <div className="card">
        <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <Target size={18} color="#6366F1" strokeWidth={1.8} /> Multi-Goal SIP Planner
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginBottom: 14 }}>
          {goals.map((g, i) => {
            const GoalIcon = g.icon;
            const goalSip = calcSIP(g.target, Math.max(1, g.years));
            const fv = calcFV((savings || 0) / enabledGoals.length, g.years);
            const funded = Math.min(100, (fv / g.target) * 100);
            return (
              <div key={g.id} className="card" style={{ padding: 14, borderColor: g.enabled ? `${g.color}25` : "rgba(255,255,255,0.05)", opacity: g.enabled ? 1 : 0.5 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <GoalIcon size={18} color={g.color} strokeWidth={1.8} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{g.name}</span>
                  </div>
                  <button onClick={() => setGoals(gs => gs.map(x => x.id === g.id ? { ...x, enabled: !x.enabled } : x))}
                    style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, border: `1px solid ${g.color}40`, background: g.enabled ? `${g.color}15` : "transparent", color: g.enabled ? g.color : "var(--text-muted)", cursor: "pointer" }}>
                    {g.enabled ? "Active" : "Disabled"}
                  </button>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Target: {fmt(g.target)} in {g.years} yrs</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: g.color }}>SIP: {fmt(goalSip)}/mo</span>
                </div>
                <ProgressBar value={funded} color={g.color} />
                <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{Math.round(funded)}% funded at current savings rate</p>
              </div>
            );
          })}
        </div>
        <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Total SIP required for all active goals</span>
          <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 20, fontWeight: 700, color: "#6366F1" }}>{fmt(totalGoalSip)}/mo</span>
        </div>
      </div>
    </motion.div>
  );
}
