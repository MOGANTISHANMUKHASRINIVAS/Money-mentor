import { useState } from "react";
import { motion } from "framer-motion";
import { Users, User, Home, Gem, Lightbulb, Puzzle } from "lucide-react";
import { BarChart, DonutChart, ProgressBar, SectionHeader } from "./shared";
import { calcOldTax, calcNewTax, calcFV, calcSIP, fmt } from "../utils";

export default function CouplePlanner() {
  const [p1, setP1] = useState({ name: "", age: "", salary: "", hra: "", sip: "", investment80c: "", nps: "" });
  const [p2, setP2] = useState({ name: "", age: "", salary: "", hra: "", sip: "", investment80c: "", nps: "" });
  const [joint, setJoint] = useState({ monthlyRent: "", goalTarget: "", goalYears: "", monthlyExpenses: "" });

  const p1Tax = calcOldTax({ salary: p1.salary, hra80: p1.hra, investment80c: p1.investment80c, nps: p1.nps });
  const p2Tax = calcOldTax({ salary: p2.salary, hra80: p2.hra, investment80c: p2.investment80c, nps: p2.nps });
  const combinedIncome = p1.salary + p2.salary;
  const combinedSip = p1.sip + p2.sip;
  const combinedTax = p1Tax.tax + p2Tax.tax;
  const netWorth10y = calcFV(combinedSip, 10);
  const jointGoalSip = calcSIP(joint.goalTarget, joint.goalYears);
  const sipSurplus = combinedSip - jointGoalSip;

  const p1Share = Math.round((p1.salary / combinedIncome) * 100);
  const p2Share = 100 - p1Share;

  const hraClaimant = p1.salary >= p2.salary ? p1.name : p2.name;
  const hraAdvice = Math.abs(p1.salary - p2.salary) > 300000
    ? `${hraClaimant} (higher earner) should claim full rent of ₹${fmt(joint.monthlyRent * 12)}/yr`
    : "Either partner can claim HRA. Split if both have HRA components.";

  const partnerFields = (partner, setPartner) => [
    { key: "name", label: "Name", type: "text" },
    { key: "age", label: "Age", type: "number" },
    { key: "salary", label: "Annual Salary (₹)", type: "number" },
    { key: "hra", label: "HRA Received (₹/yr)", type: "number" },
    { key: "sip", label: "Monthly SIP (₹)", type: "number" },
    { key: "investment80c", label: "80C Investments (₹/yr)", type: "number" },
    { key: "nps", label: "NPS Contribution (₹/yr)", type: "number" },
  ].map(({ key, label, type }) => (
    <div key={key} style={{ marginBottom: 12 }}>
      <label style={{ display: "block", marginBottom: 6, fontSize: 12, color: "var(--text-muted)" }}>{label}</label>
      <input className="inp" type={type} placeholder={label.includes("Name") ? "e.g. Rahul" : "Enter value"} value={partner[key]}
        onChange={e => setPartner(p => ({ ...p, [key]: type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value }))} />
    </div>
  ));

  return (
    <motion.div className="slide-up" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <SectionHeader icon={Users} title="Couple's Money Planner" subtitle="Joint financial optimization — HRA, NPS, SIP splits, and combined net worth" color="#a855f7" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        {[{ partner: p1, setPartner: setP1, color: "#3b82f6" }, { partner: p2, setPartner: setP2, color: "#ec4899" }].map(({ partner, setPartner, color }, idx) => (
          <motion.div key={idx} className="card" style={{ borderColor: `${color}20` }}
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: idx * 0.1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}18`, border: `1px solid ${color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <User size={16} color={color} strokeWidth={1.8} />
              </div>
              <h3 style={{ fontWeight: 600, fontSize: 14, color }}>{partner.name || `Partner ${idx + 1}`}</h3>
            </div>
            {partnerFields(partner, setPartner)}
          </motion.div>
        ))}
      </div>

      <motion.div className="card" style={{ marginBottom: 20 }}
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
        <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <Home size={16} color="#a855f7" strokeWidth={1.8} /> Joint Details & Goals
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { key: "monthlyRent", label: "Monthly Rent (₹)" },
            { key: "monthlyExpenses", label: "Monthly Household Expenses (₹)" },
            { key: "goalTarget", label: "Joint Goal Target (₹)" },
            { key: "goalYears", label: "Goal Horizon (years)" },
          ].map(({ key, label }) => (
            <div key={key}>
              <label style={{ display: "block", marginBottom: 6, fontSize: 12, color: "var(--text-muted)" }}>{label}</label>
              <input className="inp" type="number" placeholder="Enter value" value={joint[key]}
                onChange={e => setJoint(p => ({ ...p, [key]: e.target.value === "" ? "" : Number(e.target.value) }))} />
            </div>
          ))}
        </div>
      </motion.div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <motion.div className="card" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.3 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Combined Income Overview</h3>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 14 }}>
            <DonutChart segments={[{ pct: p1Share, color: "#3b82f6" }, { pct: p2Share, color: "#ec4899" }]} size={100} />
            <div style={{ flex: 1 }}>
              {[{ label: p1.name, val: p1.salary, pct: p1Share, color: "#3b82f6" }, { label: p2.name, val: p2.salary, pct: p2Share, color: "#ec4899" }].map((x, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{x.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: x.color }}>{x.pct}% · {fmt(x.val)}</span>
                  </div>
                  <ProgressBar value={x.pct} color={x.color} />
                </div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12 }}>
            {[
              { label: "Combined Annual Income", value: fmt(combinedIncome), color: "var(--text-primary)" },
              { label: "Combined Monthly SIP", value: fmt(combinedSip) + "/mo", color: "#22c55e" },
              { label: "Combined Annual Tax", value: fmt(combinedTax), color: "#ef4444" },
              { label: "Monthly Surplus (after expenses)", value: fmt(Math.max(0, (combinedIncome / 12) - joint.monthlyExpenses - combinedSip)), color: "#3b82f6" },
            ].map((r, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{r.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: r.color }}>{r.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.4 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Tax Breakdown (Old Regime)</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
            {[
              { label: p1.name + " Tax", value: fmt(p1Tax.tax), color: "#3b82f6" },
              { label: p2.name + " Tax", value: fmt(p2Tax.tax), color: "#ec4899" },
              { label: "Combined Tax", value: fmt(combinedTax), color: "#ef4444" },
              { label: "Effective Rate", value: ((combinedTax / combinedIncome) * 100).toFixed(1) + "%", color: "#facc15" },
            ].map((r, i) => (
              <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "10px 12px" }}>
                <p style={{ fontSize: 11, color: "var(--text-muted)" }}>{r.label}</p>
                <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 16, fontWeight: 700, color: r.color, marginTop: 3 }}>{r.value}</p>
              </div>
            ))}
          </div>
          <BarChart
            data={[
              { label: p1.name, label2: fmt(p1Tax.tax), value: p1Tax.tax },
              { label: p2.name, label2: fmt(p2Tax.tax), value: p2Tax.tax },
            ]}
            colors={["#3b82f6", "#ec4899"]}
          />
        </motion.div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <motion.div style={{ background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.15)", borderRadius: 12, padding: 16 }}
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.5 }}>
            <p style={{ fontSize: 12, color: "#a855f7", fontWeight: 600, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
              <Home size={14} /> HRA Optimization
            </p>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>{hraAdvice}</p>
            <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Annual rent paid:</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#a855f7" }}>{fmt(joint.monthlyRent * 12)}</span>
            </div>
          </motion.div>

          <motion.div style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)", borderRadius: 12, padding: 16 }}
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.6 }}>
            <p style={{ fontSize: 12, color: "#22c55e", fontWeight: 600, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
              <Puzzle size={14} /> NPS Matching Strategy
            </p>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>
              {p1.salary > p2.salary
                ? `${p1.name} (higher bracket) should max NPS to ₹50k. ${p2.name} can invest ₹${fmt(Math.max(0, 50000 - p2.nps))} more.`
                : `Both partners should maximize NPS contributions. Combined benefit: ${fmt((p1.nps + p2.nps) * 0.3)}/yr saved.`}
            </p>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{p1.name} NPS used</span>
                <span style={{ fontSize: 11, color: "#22c55e" }}>{fmt(p1.nps)} / ₹50k</span>
              </div>
              <ProgressBar value={p1.nps} max={50000} color="#22c55e" />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{p2.name} NPS used</span>
                <span style={{ fontSize: 11, color: "#ec4899" }}>{fmt(p2.nps)} / ₹50k</span>
              </div>
              <ProgressBar value={p2.nps} max={50000} color="#ec4899" />
            </div>
          </motion.div>
        </div>

        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.7 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <Gem size={16} color="#a855f7" strokeWidth={1.8} /> Combined Net Worth Projector
          </h3>
          <BarChart
            data={[1, 3, 5, 10].map(y => ({ label: `${y}Y`, label2: fmt(calcFV(combinedSip, y)), value: calcFV(combinedSip, y) }))}
            colors={["#3b82f6", "#a855f7", "#22c55e", "#6366F1"]}
          />
          <div style={{ marginTop: 14, padding: "10px 12px", background: "rgba(168,85,247,0.06)", borderRadius: 10 }}>
            {[
              { label: "Joint Goal Target", value: fmt(joint.goalTarget), color: "var(--text-primary)" },
              { label: "Required Monthly SIP", value: fmt(jointGoalSip) + "/mo", color: "#a855f7" },
              { label: "Current SIP Surplus", value: (sipSurplus >= 0 ? "+" : "") + fmt(sipSurplus) + "/mo", color: sipSurplus >= 0 ? "#22c55e" : "#ef4444" },
            ].map((r, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: i < 2 ? 6 : 0 }}>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{r.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: r.color }}>{r.value}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 10, background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "8px 12px" }}>
            <p style={{ fontSize: 12, color: "#a855f7", fontWeight: 600, marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
              <Lightbulb size={12} /> Optimal SIP Split
            </p>
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{p1.name}: {fmt(combinedSip * p1Share / 100)}/mo ({p1Share}%) · {p2.name}: {fmt(combinedSip * p2Share / 100)}/mo ({p2Share}%)</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>Proportional to income for balanced wealth accumulation</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
