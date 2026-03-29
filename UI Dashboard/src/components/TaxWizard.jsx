// @ts-nocheck
import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Wallet, AlertTriangle, ClipboardList, Check, Lightbulb } from "lucide-react";
import { BarChart, ProgressBar, SectionHeader } from "./shared";
import { calcOldTax, calcNewTax, fmt } from "../utils";

const DEDUCTIONS = [
  { key: "investment80c", label: "80C — ELSS / PPF / NSC / EPF", max: 150000, color: "#3b82f6", tip: "Best: ELSS gives market returns + tax benefit" },
  { key: "nps80ccd", label: "80CCD(1B) — NPS Extra", max: 50000, color: "#22c55e", tip: "Additional ₹50k deduction over 80C limit" },
  { key: "section80D", label: "80D — Health Insurance Premium", max: 25000, color: "#f97316", tip: "₹25k self + ₹25k parents (50k if senior)" },
  { key: "hra80", label: "HRA Exemption", max: 0, color: "#facc15", tip: "Claim if paying rent — submit landlord receipts" },
  { key: "homeLoanInterest", label: "Section 24 — Home Loan Interest", max: 200000, color: "#a855f7", tip: "Up to ₹2L interest on self-occupied property" },
  { key: "lta", label: "LTA — Leave Travel Allowance", max: 0, color: "#ec4899", tip: "Claim twice in 4-year block for travel" },
];

export default function TaxWizard({ initialData = {} }) {
  const [tax, setTax] = useState({
    salary: initialData.baseSalary || "",
    hra80: initialData.hra || "",
    investment80c: initialData.investment80c || "",
    nps80ccd: initialData.nps80ccd || "",
    section80D: initialData.section80D || "",
    homeLoanInterest: initialData.homeLoanInterest || "",
    lta: "",
  });

  const oldTax = calcOldTax({ ...tax, nps: tax.nps80ccd });
  const newTax = calcNewTax(tax);
  const bestRegime = oldTax.tax <= newTax.tax ? "Old" : "New";
  const savings = Math.abs(oldTax.tax - newTax.tax);

  const missingDeductions = DEDUCTIONS.filter(d => d.max > 0 && (tax[d.key] || 0) < d.max);
  const totalPossibleSaving = missingDeductions.reduce((sum, d) => sum + (d.max - (tax[d.key] || 0)) * 0.3, 0);

  const investmentRecs = [
    { name: "ELSS Mutual Fund", lock: "3 yrs", returns: "12–15%", risk: "High", liquidity: "Low", section: "80C", color: "#6366F1" },
    { name: "PPF", lock: "15 yrs", returns: "7.1%", risk: "None", liquidity: "Very Low", section: "80C", color: "#3b82f6" },
    { name: "NPS Tier-1", lock: "Till retirement", returns: "9–11%", risk: "Low-Med", liquidity: "Very Low", section: "80CCD", color: "#22c55e" },
    { name: "Tax-saving FD", lock: "5 yrs", returns: "6.5–7%", risk: "None", liquidity: "None", section: "80C", color: "#facc15" },
    { name: "NSC", lock: "5 yrs", returns: "7.7%", risk: "None", liquidity: "None", section: "80C", color: "#a855f7" },
    { name: "Health Insurance", lock: "Annual", returns: "Protection", risk: "None", liquidity: "High", section: "80D", color: "#f97316" },
  ];

  return (
    <motion.div className="slide-up" style={{ paddingBottom: 40 }} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <SectionHeader icon={BarChart3} title="Tax Wizard" subtitle="Identify every deduction you're missing and compare Old vs New regime" color="#facc15" />

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <motion.div className="card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Salary & Income</h3>
            <label>Gross Annual Salary (₹)</label>
            <input className="inp" type="number" value={tax.salary} placeholder="e.g. 1500000"
              onChange={e => setTax(p => ({ ...p, salary: e.target.value === "" ? "" : Number(e.target.value) }))} />
          </motion.div>

          <motion.div className="card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.2 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Deductions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {DEDUCTIONS.map(({ key, label, max, color, tip }) => (
                <div key={key}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <label style={{ margin: 0, color: "var(--text-secondary)" }}>{label}</label>
                    {max > 0 && <span style={{ fontSize: 10, color: "var(--text-muted)" }}>Max: {fmt(max)}</span>}
                  </div>
                  <input className="inp" type="number" value={tax[key]}
                    placeholder={max > 0 ? `0 – ${fmt(max)}` : "Enter amount"}
                    onChange={e => setTax(p => ({ ...p, [key]: e.target.value === "" ? "" : Number(e.target.value) }))} />
                  {max > 0 && <ProgressBar value={tax[key] || 0} max={max} color={color} />}
                  <p style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 3 }}>{tip}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="grid-2">
            {[
              { regime: "Old Regime", data: oldTax, color: "#facc15", desc: "All deductions allowed" },
              { regime: "New Regime", data: newTax, color: "#3b82f6", desc: "Lower slabs, no deductions" },
            ].map((r, i) => (
              <motion.div key={i} className="card" style={{ borderColor: bestRegime === r.regime.split(" ")[0] ? "rgba(34,197,94,0.3)" : `${r.color}20`, position: "relative" }} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.3 + i * 0.1 }}>
                {bestRegime === r.regime.split(" ")[0] && (
                  <span className="tag-green" style={{ position: "absolute", top: 12, right: 12, display: "flex", alignItems: "center", gap: 4 }}>
                    <Check size={12} /> Best for You
                  </span>
                )}
                <p style={{ fontSize: 12, color: r.color, fontWeight: 600 }}>{r.regime}</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 12 }}>{r.desc}</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)" }}>Taxable Income</p>
                <p style={{ fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>{fmt(r.data.taxable)}</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)" }}>Tax Payable</p>
                <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 26, fontWeight: 800, color: r.color }}>{fmt(r.data.tax)}</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>Effective Rate: {tax.salary > 0 ? ((r.data.tax / tax.salary) * 100).toFixed(1) : 0}%</p>
              </motion.div>
            ))}
          </div>

          <motion.div style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.08), rgba(34,197,94,0.03))", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 14, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.5 }}>
            <div>
              <p style={{ fontSize: 12, color: "#4ade80", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                <Wallet size={14} /> Switch to {bestRegime} Regime and Save
              </p>
              <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>Annual tax savings by choosing the optimal regime</p>
            </div>
            <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 28, fontWeight: 800, color: "#22c55e" }}>{fmt(savings)}</p>
          </motion.div>

          <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.6 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 4, fontSize: 14 }}>Tax Comparison</h3>
            <BarChart
              data={[
                { label: "Old Regime", label2: fmt(oldTax.tax), value: oldTax.tax },
                { label: "New Regime", label2: fmt(newTax.tax), value: newTax.tax },
                { label: "You Save", label2: fmt(savings), value: savings },
              ]}
              colors={["#facc15", "#3b82f6", "#22c55e"]}
            />
          </motion.div>

          {missingDeductions.length > 0 && (
            <motion.div className="card" style={{ borderColor: "rgba(250,204,21,0.2)" }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.7 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <AlertTriangle size={16} color="#facc15" /> Missing Deductions Found
                </h3>
                <span className="tag-green">Save up to {fmt(totalPossibleSaving)}</span>
              </div>
              {missingDeductions.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px", marginBottom: 6, background: "rgba(255,255,255,0.02)", borderRadius: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: d.color }} />
                    <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{d.label}</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className="tag-green">Save {fmt((d.max - (tax[d.key] || 0)) * 0.3)}</span>
                    <p style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>Invest {fmt(d.max - (tax[d.key] || 0))} more</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.8 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <ClipboardList size={16} color="#6366F1" /> Tax-Saving Investments (Ranked)
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {investmentRecs.map((inv, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.05)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 15, fontWeight: 700, color: "#fff", background: inv.color, borderRadius: 6, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{inv.name}</p>
                      <p style={{ fontSize: 11, color: "var(--text-muted)" }}>Lock-in: {inv.lock} · Returns: {inv.returns}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span className="tag-yellow">{inv.section}</span>
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Risk: {inv.risk}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
