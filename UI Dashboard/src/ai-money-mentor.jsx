// @ts-nocheck
import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Heart, Flame, BarChart3, Users, Microscope,
  Sparkles, Calculator, Bot, Wallet,
  Target, TrendingUp, AlertTriangle, CheckCircle, ChevronRight,
  Download, LogOut,
} from "lucide-react";
import { ScoreRing, LineSparkline, InsightIcon } from "./components/shared";
import { calcSIP, calcRetirementCorpus, calcOldTax, calcNewTax, fmt } from "./utils";
import { LIFE_EVENTS, EVENT_ADVICE } from "./mockData";
import HealthScore from "./components/HealthScore";
import FirePlanner from "./components/FirePlanner";
import TaxWizard from "./components/TaxWizard";
import CouplePlanner from "./components/CouplePlanner";
import MfXray from "./components/MfXray";
import LifeEvents from "./components/LifeEvents";
import SipCalculatorTab from "./components/SipCalculatorTab";
import LiveStockTicker from "./components/LiveStockTicker";
import AiSuggestions from "./components/AiSuggestions";
import HelpBox from "./components/HelpBox";

const ACCENT = "#dc2626";


const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "#dc2626" },
  { id: "ai", label: "AI Suggestions", icon: Bot, color: "#6366f1" },
  { id: "live", label: "Live Market", icon: TrendingUp, color: "#22c55e" },
  { id: "health", label: "Money Health", icon: Heart, color: "#ec4899" },
  { id: "fire", label: "FIRE Planner", icon: Flame, color: "#f97316" },
  { id: "tax", label: "Tax Wizard", icon: BarChart3, color: "#facc15" },
  { id: "couple", label: "Couple Planner", icon: Users, color: "#a855f7" },
  { id: "mf", label: "MF X-Ray", icon: Microscope, color: "#3b82f6" },
  { id: "life", label: "Life Events", icon: Sparkles, color: "#22c55e" },
  { id: "sip", label: "SIP Calculator", icon: Calculator, color: "#0EA5E9" },
];

export default function AiMoneyMentor({ userSession, onLogout }) {
  const fp = userSession?.financialProfile || {};
  const displayName = userSession?.firstName
    ? `${userSession.firstName}${userSession.lastName ? ` ${userSession.lastName}` : ""}`
    : "there";
  const [activeTab, setActiveTab] = useState("dashboard");
  const [notification, setNotification] = useState(null);

  // Derive from onboarding profile
  const fire = {
    age: Number(fp.age || 0),
    retireAge: Number(fp.targetRetireAge || 60),
    expenses: Number(fp.monthlyExpenses || 0),
    savings: Number(fp.sipAmount || fp.currentSavings || 0),
  };
  const tax = {
    salary: Number(fp.baseSalary || 0),
    hra80: Number(fp.hra || 0),
    investment80c: Number(fp.investment80c || 0),
    nps: Number(fp.nps80ccd || 0),
    homeLoanInterest: Number(fp.homeLoanInterest || 0),
    section80D: Number(fp.section80D || 0),
  };
  const totalPortfolio = Number(fp.existingMF || 0) + Number(fp.existingPPF || 0) + Number(fp.existingEPF || 0);

  const showNotif = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Dashboard calculations from real profile
  const yearsToRetire = Math.max(1, fire.retireAge - fire.age);
  const corpus = calcRetirementCorpus(fire.expenses, yearsToRetire);
  const fireCalc = { corpus, sip: calcSIP(corpus, yearsToRetire), yearsToRetire, equity: Math.max(20, 100 - fire.age), debt: 100 - Math.max(20, 100 - fire.age) };
  const oldTax = calcOldTax(tax);
  const newTax = calcNewTax(tax);
  const bestRegime = oldTax.tax < newTax.tax ? "Old" : "New";
  const riskHint = fp.riskTolerance || "";
  const riskBoost = /aggressive/i.test(riskHint) ? 20 : /moderate/i.test(riskHint) ? 15 : 10;
  const savingsRate = fire.expenses > 0 ? Math.min(100, ((Number(fp.monthlyIncome || 0) - fire.expenses) / Math.max(1, Number(fp.monthlyIncome || 1))) * 100) : 0;
  const healthScore = Math.min(100, Math.round(
    Math.min(30, savingsRate) +
    riskBoost +
    (totalPortfolio > 0 ? Math.min(30, (totalPortfolio / Math.max(1, corpus)) * 30) : 0) +
    (tax.investment80c >= 150000 ? 10 : Math.round((tax.investment80c / 150000) * 10)) +
    (Number(fp.lifeInsuranceCover || 0) >= Number(fp.baseSalary || 0) * 10 ? 10 : 0)
  ));

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
  };

  // ── Download financial report as HTML file ──────────────────────────────
  const downloadReport = () => {
    const name = `${userSession?.firstName || ""} ${userSession?.lastName || ""}`.trim() || "User";
    const date = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
    const r = (v) => v || "—";
    const fmtN = (v) => v ? fmt(Number(v)) : "—";

    const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Money Mentor Report — ${name}</title>
<style>
  body{font-family:'Segoe UI',sans-serif;background:#0a0a0a;color:#f1f5f9;margin:0;padding:32px}
  h1{color:#f87171;font-size:24px;margin-bottom:4px}
  h2{color:#dc2626;font-size:16px;margin:24px 0 10px;border-bottom:1px solid #1f1f1f;padding-bottom:6px}
  .meta{color:#64748b;font-size:13px;margin-bottom:28px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}
  .card{background:#111;border:1px solid #1f1f1f;border-radius:12px;padding:14px}
  .label{font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}
  .value{font-size:16px;font-weight:700;color:#f1f5f9}
  .green{color:#22c55e}.red{color:#ef4444}.yellow{color:#facc15}.blue{color:#3b82f6}.purple{color:#a855f7}
  .section{background:#111;border:1px solid #1f1f1f;border-radius:12px;padding:18px;margin-bottom:14px}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th{text-align:left;color:#64748b;font-weight:600;padding:6px 10px;border-bottom:1px solid #1f1f1f}
  td{padding:8px 10px;border-bottom:1px solid #0f0f0f;color:#cbd5e1}
  .tag{display:inline-block;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600}
  .tag-green{background:rgba(34,197,94,.12);color:#4ade80}
  .tag-red{background:rgba(239,68,68,.12);color:#f87171}
  .tag-yellow{background:rgba(250,204,21,.12);color:#fde047}
  .footer{margin-top:32px;font-size:11px;color:#334155;text-align:center}
</style></head>
<body>
<h1>₹ Money Mentor — Financial Report</h1>
<div class="meta">Prepared for: <b style="color:#f1f5f9">${name}</b> &nbsp;|&nbsp; ${userSession?.email || ""} &nbsp;|&nbsp; Generated: ${date}</div>

<h2>Profile Summary</h2>
<div class="grid">
  <div class="card"><div class="label">Age</div><div class="value">${r(fp.age)} yrs</div></div>
  <div class="card"><div class="label">Occupation</div><div class="value">${r(fp.occupation)}</div></div>
  <div class="card"><div class="label">Monthly Income</div><div class="value green">${fmtN(fp.monthlyIncome)}</div></div>
  <div class="card"><div class="label">Monthly Expenses</div><div class="value red">${fmtN(fp.monthlyExpenses)}</div></div>
  <div class="card"><div class="label">Risk Tolerance</div><div class="value purple">${r(fp.riskTolerance)}</div></div>
  <div class="card"><div class="label">Primary Goal</div><div class="value blue">${r(fp.primaryGoal)}</div></div>
</div>

<h2>Portfolio</h2>
<div class="grid">
  <div class="card"><div class="label">Mutual Funds</div><div class="value">${fmtN(fp.existingMF)}</div></div>
  <div class="card"><div class="label">PPF Balance</div><div class="value">${fmtN(fp.existingPPF)}</div></div>
  <div class="card"><div class="label">EPF / NPS</div><div class="value">${fmtN(fp.existingEPF)}</div></div>
  <div class="card"><div class="label">Total Portfolio</div><div class="value green">${fmtN(totalPortfolio)}</div></div>
</div>

<h2>FIRE Plan</h2>
<div class="section">
<div class="grid">
  <div><div class="label">Target Retire Age</div><div class="value">${r(fp.targetRetireAge)} yrs</div></div>
  <div><div class="label">Years to Retire</div><div class="value yellow">${yearsToRetire} yrs</div></div>
  <div><div class="label">Corpus Required</div><div class="value red">${fmt(corpus)}</div></div>
  <div><div class="label">Monthly SIP Needed</div><div class="value red">${fmt(fireCalc.sip)}</div></div>
  <div><div class="label">Desired Monthly Draw</div><div class="value">${fmtN(fp.desiredMonthlyCorpus)}</div></div>
  <div><div class="label">Inflation Rate</div><div class="value">${r(fp.inflationRate)}%</div></div>
</div>
</div>

<h2>Tax Analysis</h2>
<div class="section">
<table>
<tr><th>Regime</th><th>Taxable Income</th><th>Tax Payable</th><th>Effective Rate</th><th>Verdict</th></tr>
<tr>
  <td>Old Regime</td>
  <td>${fmt(oldTax.taxable)}</td>
  <td>${fmt(oldTax.tax)}</td>
  <td>${fp.baseSalary ? ((oldTax.tax / Number(fp.baseSalary)) * 100).toFixed(1) : "—"}%</td>
  <td>${bestRegime === "Old" ? '<span class="tag tag-green">✓ Best for You</span>' : ""}</td>
</tr>
<tr>
  <td>New Regime</td>
  <td>${fmt(newTax.taxable)}</td>
  <td>${fmt(newTax.tax)}</td>
  <td>${fp.baseSalary ? ((newTax.tax / Number(fp.baseSalary)) * 100).toFixed(1) : "—"}%</td>
  <td>${bestRegime === "New" ? '<span class="tag tag-green">✓ Best for You</span>' : ""}</td>
</tr>
</table>
<p style="margin-top:12px;font-size:13px;color:#64748b">Switching to <b style="color:#22c55e">${bestRegime} Regime</b> saves you <b style="color:#22c55e">${fmt(Math.abs(oldTax.tax - newTax.tax))}</b> per year.</p>
</div>

<h2>Insurance Coverage</h2>
<div class="grid">
  <div class="card"><div class="label">Life Insurance Cover</div><div class="value">${fmtN(fp.lifeInsuranceCover)}</div><div style="font-size:11px;color:#64748b;margin-top:4px">Recommended: ${fmtN(Number(fp.monthlyIncome || 0) * 12 * 15)}</div></div>
  <div class="card"><div class="label">Health Insurance Cover</div><div class="value">${fmtN(fp.healthInsuranceCover)}</div><div style="font-size:11px;color:#64748b;margin-top:4px">Recommended: ₹10–25L</div></div>
  <div class="card"><div class="label">Term Insurance</div><div class="value ${fp.hasTerm === "Yes" ? "green" : "red"}">${r(fp.hasTerm)}</div></div>
  <div class="card"><div class="label">Dependents</div><div class="value">${r(fp.dependents)}</div></div>
</div>

<h2>Financial Health Score</h2>
<div class="section" style="text-align:center">
  <div style="font-size:56px;font-weight:800;color:${healthScore >= 70 ? "#22c55e" : healthScore >= 45 ? "#facc15" : "#ef4444"}">${healthScore}</div>
  <div style="font-size:14px;color:#64748b">out of 100 — ${healthScore >= 70 ? "Excellent" : healthScore >= 45 ? "Moderate" : "Needs Work"}</div>
</div>

<div class="footer">
  This report is generated by Money Mentor AI. It is for informational purposes only and does not constitute SEBI-registered financial advice.<br>
  Please consult a certified financial planner before making investment decisions.
</div>
</body></html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MoneyMentor_Report_${name.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showNotif("Report downloaded!", "success");
  };

  const staggerContainer = {
    animate: { transition: { staggerChildren: 0.06 } }
  };

  const staggerItem = {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35 } }
  };

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", minHeight: "100vh", color: "var(--text-primary)" }}>
      {/* Background */}
      <div style={{
        position: "fixed", inset: 0, zIndex: -1,
        background: "linear-gradient(135deg, #0a0a0a 0%, #000000 50%, #0a0a0a 100%)",
        backgroundImage: "radial-gradient(ellipse 80% 50% at 20% 10%, rgba(185,28,28,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(127,29,29,0.08) 0%, transparent 55%), radial-gradient(ellipse 50% 60% at 60% 30%, rgba(69,10,10,0.15) 0%, transparent 50%)"
      }} />

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <Motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: "fixed", top: 20, right: 20, zIndex: 999,
              background: notification.type === "error" ? "rgba(127, 29, 29, 0.9)" : "rgba(20, 83, 45, 0.9)",
              backdropFilter: "blur(12px)",
              border: `1px solid ${notification.type === "error" ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`,
              padding: "12px 20px", borderRadius: 14, fontSize: 14,
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
              display: "flex", alignItems: "center", gap: 8
            }}
          >
            {notification.type === "error"
              ? <AlertTriangle size={16} color="#f87171" />
              : <CheckCircle size={16} color="#4ade80" />
            }
            {notification.msg}
          </Motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: "flex", minHeight: "100vh" }}>
        {/* ======== SIDEBAR ======== */}
        <aside style={{
          width: 240, padding: "20px 12px",
          display: "flex", flexDirection: "column", gap: 2, flexShrink: 0,
          position: "sticky", top: 0, height: "100vh",
          background: "rgba(0, 0, 0, 0.75)",
          backdropFilter: "blur(20px)",
          borderRight: "1px solid rgba(220,38,38,0.12)",
        }}>
          <div style={{ padding: "8px 12px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: "linear-gradient(135deg, #b91c1c, #7f1d1d)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: 16, color: "#fff",
                boxShadow: "0 4px 16px rgba(185,28,28,0.35)"
              }}>₹</div>
              <div>
                <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 14, color: "var(--text-primary)" }}>Money Mentor</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)" }}>AI Finance Platform</p>
              </div>
            </div>
          </div>

          {NAV_ITEMS.map(n => {
            const IconComp = n.icon;
            const isActive = activeTab === n.id;
            return (
              <Motion.div
                key={n.id}
                className={`nav-item ${isActive ? "nav-active" : ""}`}
                onClick={() => setActiveTab(n.id)}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <IconComp size={18} color={isActive ? n.color : "var(--text-muted)"} strokeWidth={isActive ? 2 : 1.5} />
                <span style={{ fontSize: 13, color: isActive ? n.color : undefined }}>{n.label}</span>
              </Motion.div>
            );
          })}

          <div style={{ flex: 1, minHeight: 16 }} />
          <div style={{ padding: "12px 12px 8px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6, paddingLeft: 4 }}>Signed in</p>
            <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", paddingLeft: 4, marginBottom: 10, wordBreak: "break-all" }}>{userSession?.email || "—"}</p>
            <button type="button" className="btn-ghost"
              onClick={() => downloadReport()}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13, marginBottom: 8 }}>
              <Download size={16} /> Download Report
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onLogout?.()}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13 }}
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>

        </aside>

        {/* ======== MAIN CONTENT ======== */}
        <main style={{ flex: 1, padding: 28, overflowY: "auto" }}>
          <AnimatePresence mode="wait">
            {/* ====== DASHBOARD ====== */}
            {activeTab === "dashboard" && (
              <Motion.div key="dashboard" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                <Motion.div variants={staggerContainer} initial="initial" animate="animate">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                    <div>
                      <h1 style={{ fontFamily: "'Poppins',sans-serif", fontSize: 24, fontWeight: 700 }}>Namaste{displayName !== "there" ? `, ${displayName.split(" ")[0]}` : ""}!</h1>
                      <p style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 3 }}>Here's your complete financial health overview</p>
                    </div>
                    <Motion.button
                      className="btn-red"
                      onClick={() => setActiveTab("ai")}
                      style={{ display: "flex", alignItems: "center", gap: 8, width: "auto" }}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Bot size={18} /> AI Suggestions
                    </Motion.button>
                  </div>

                  {/* Score + Stats */}
                  <Motion.div variants={staggerItem} style={{ display: "grid", gridTemplateColumns: "190px 1fr 1fr 1fr", gap: 14, marginBottom: 20 }}>
                    <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 20 }}>
                      <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 10 }}>Financial Health Score</p>
                      <div style={{ position: "relative", width: 130, height: 130 }}>
                        <ScoreRing score={healthScore} />
                        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 26, fontWeight: 800, color: healthScore >= 70 ? "#22c55e" : healthScore >= 45 ? "#facc15" : "#ef4444" }}>{healthScore}</span>
                          <span style={{ fontSize: 10, color: "var(--text-muted)" }}>/ 100</span>
                        </div>
                      </div>
                      <span className={healthScore >= 70 ? "tag-green" : healthScore >= 45 ? "tag-yellow" : "tag-red"} style={{ marginTop: 8 }}>
                        {healthScore >= 70 ? "Excellent" : healthScore >= 45 ? "Moderate" : "Needs Work"}
                      </span>
                    </div>

                    {[
                      { label: "Monthly Income", value: fmt(Number(fp.monthlyIncome || 0)), change: fp.monthlyIncome ? "Live" : "—", up: true, spark: [0,0,0,0,0,0,0,0] },
                      { label: "Monthly Expenses", value: fmt(fire.expenses), change: fire.expenses ? "Live" : "—", up: false, spark: [0,0,0,0,0,0,0,0] },
                      { label: "Total Portfolio", value: fmt(totalPortfolio), change: totalPortfolio ? "Live" : "—", up: true, spark: [0,0,0,0,0,0,0,0] },
                    ].map((stat, i) => (
                      <Motion.div key={i} className="card" variants={staggerItem}>
                        <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>{stat.label}</p>
                        <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 22, fontWeight: 700 }}>{stat.value}</p>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                          <span className={stat.up ? "tag-green" : "tag-red"}>{stat.change} MoM</span>
                          <LineSparkline data={stat.spark} color={stat.up ? "#22c55e" : "#ef4444"} />
                        </div>
                      </Motion.div>
                    ))}
                  </Motion.div>

                  {/* Quick Insight Cards */}
                  <Motion.div className="grid-3" style={{ marginBottom: 20 }} variants={staggerItem}>
                    {[
                      { icon: Wallet, iconColor: "#22c55e", title: "Tax Saving Opportunity", value: fmt(Math.abs(oldTax.tax - newTax.tax)), desc: `Switch to ${bestRegime} Regime`, color: "#22c55e", tag: "Action Required", tagClass: "tag-green" },
                      { icon: Target, iconColor: ACCENT, title: "FIRE Target Corpus", value: fmt(fireCalc.corpus), desc: `Need ${fmt(fireCalc.sip)}/mo SIP`, color: ACCENT, tag: `${fireCalc.yearsToRetire} yrs away`, tagClass: "tag-yellow" },
                      { icon: TrendingUp, iconColor: "#22c55e", title: "Portfolio Value", value: fmt(totalPortfolio), desc: `MF: ${fmt(Number(fp.existingMF||0))} · PPF: ${fmt(Number(fp.existingPPF||0))}`, color: "#22c55e", tag: fp.xirr ? `XIRR: ${fp.xirr}%` : "XIRR: —", tagClass: "tag-green" },
                    ].map((ins, i) => (
                      <Motion.div key={i} className="card" style={{ borderColor: `${ins.color}22` }} variants={staggerItem} whileHover={{ scale: 1.02 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                          <InsightIcon icon={ins.icon} color={ins.iconColor} />
                          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{ins.title}</span>
                        </div>
                        <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 24, fontWeight: 700, color: ins.color }}>{ins.value}</p>
                        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{ins.desc}</p>
                        <span className={ins.tagClass} style={{ marginTop: 10, display: "inline-block" }}>{ins.tag}</span>
                      </Motion.div>
                    ))}
                  </Motion.div>

                  {/* Quick Nav Cards */}
                  <Motion.div className="grid-3" style={{ marginBottom: 20 }} variants={staggerItem}>
                    {NAV_ITEMS.filter(n => n.id !== "dashboard").slice(0, 6).map(n => {
                      const IconComp = n.icon;
                      return (
                        <Motion.div
                          key={n.id} className="card"
                          style={{ padding: 14, cursor: "pointer", borderColor: `${n.color}18` }}
                          onClick={() => setActiveTab(n.id)}
                          whileHover={{ scale: 1.03, borderColor: `${n.color}40` }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{
                              width: 38, height: 38, borderRadius: 10,
                              background: `${n.color}12`, border: `1px solid ${n.color}20`,
                              display: "flex", alignItems: "center", justifyContent: "center"
                            }}>
                              <IconComp size={18} color={n.color} strokeWidth={1.8} />
                            </div>
                            <div>
                              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{n.label}</p>
                              <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
                                {n.id === "ai" && "Stocks, SIP & insurance plan"}
                                {n.id === "live" && "Real-time NSE/BSE quotes & charts"}
                                {n.id === "health" && "Get your wellness score"}
                                {n.id === "fire" && "Plan your retirement"}
                                {n.id === "tax" && "Find missing deductions"}
                                {n.id === "couple" && "Joint wealth optimization"}
                                {n.id === "mf" && "Deep portfolio analysis"}
                                {n.id === "life" && "Life event guidance"}
                                {n.id === "sip" && "Calculate real returns via AMFI"}
                              </p>
                            </div>
                            <ChevronRight size={16} color="var(--text-muted)" style={{ marginLeft: "auto" }} />
                          </div>
                        </Motion.div>
                      );
                    })}
                  </Motion.div>

                  {/* Portfolio Summary from profile */}
                  <Motion.div className="card" variants={staggerItem}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                      <h3 style={{ fontWeight: 600, fontSize: 14 }}>Your Investment Portfolio</h3>
                      <span className="tag-green">From your profile</span>
                    </div>
                    {[
                      { label: "Mutual Funds", value: Number(fp.existingMF || 0), color: "#6366f1", icon: "MF" },
                      { label: "PPF", value: Number(fp.existingPPF || 0), color: "#22c55e", icon: "PPF" },
                      { label: "EPF / NPS", value: Number(fp.existingEPF || 0), color: "#f97316", icon: "EPF" },
                    ].map((item, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 34, height: 34, borderRadius: 8, background: `${item.color}18`, border: `1px solid ${item.color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: item.color }}>
                            {item.icon}
                          </div>
                          <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>{item.label}</p>
                        </div>
                        <p style={{ fontSize: 14, fontWeight: 600, color: item.value > 0 ? "var(--text-primary)" : "var(--text-muted)" }}>
                          {item.value > 0 ? fmt(item.value) : "Not entered"}
                        </p>
                      </div>
                    ))}
                    <div style={{ marginTop: 12, padding: "10px 14px", background: "rgba(99,102,241,0.06)", borderRadius: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Total Portfolio Value</span>
                      <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 18, fontWeight: 700, color: "#6366f1" }}>{fmt(totalPortfolio)}</span>
                    </div>
                    {fp.numFunds && (
                      <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 10 }}>
                        {fp.numFunds} funds · {fp.directOrRegular || "—"} plans · {fp.largeCapOverlap || "—"} overlap
                        {fp.xirr ? ` · XIRR: ${fp.xirr}%` : ""}
                      </p>
                    )}
                  </Motion.div>

                </Motion.div>
              </Motion.div>
            )}

            {activeTab === "ai" && <Motion.div key="ai" variants={pageVariants} initial="initial" animate="animate" exit="exit"><AiSuggestions fp={fp} /></Motion.div>}
            {activeTab === "live" && <Motion.div key="live" variants={pageVariants} initial="initial" animate="animate" exit="exit"><LiveStockTicker /></Motion.div>}
            {activeTab === "health" && <Motion.div key="health" variants={pageVariants} initial="initial" animate="animate" exit="exit"><HealthScore initialData={fp} /></Motion.div>}            {activeTab === "fire" && <Motion.div key="fire" variants={pageVariants} initial="initial" animate="animate" exit="exit"><FirePlanner initialData={fp} /></Motion.div>}
            {activeTab === "tax" && <Motion.div key="tax" variants={pageVariants} initial="initial" animate="animate" exit="exit"><TaxWizard initialData={fp} /></Motion.div>}
            {activeTab === "couple" && <Motion.div key="couple" variants={pageVariants} initial="initial" animate="animate" exit="exit"><CouplePlanner /></Motion.div>}
            {activeTab === "mf" && <Motion.div key="mf" variants={pageVariants} initial="initial" animate="animate" exit="exit"><MfXray userProfile={fp} /></Motion.div>}
            {activeTab === "life" && <Motion.div key="life" variants={pageVariants} initial="initial" animate="animate" exit="exit"><LifeEvents /></Motion.div>}
            {activeTab === "sip" && <Motion.div key="sip" variants={pageVariants} initial="initial" animate="animate" exit="exit"><SipCalculatorTab /></Motion.div>}
          </AnimatePresence>
        </main>
      </div>
      {/* Floating Gemini Help Box */}
      <HelpBox fp={fp} />
    </div>
  );
}
