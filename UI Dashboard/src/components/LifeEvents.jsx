// @ts-nocheck
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Banknote, Landmark, Heart, Baby, Briefcase, Home, Check, AlertTriangle, MousePointerClick, Lightbulb } from "lucide-react";
import { ProgressBar, SectionHeader } from "./shared";
import { LIFE_EVENTS, EVENT_ADVICE } from "../mockData";
import { fmt } from "../utils";

const ICON_MAP = {
  bonus: Banknote,
  inheritance: Landmark,
  marriage: Heart,
  baby: Baby,
  jobchange: Briefcase,
  home: Home,
};

export default function LifeEvents() {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ amount: "", income: "", age: "", riskProfile: "moderate" });

  const advice = selected ? EVENT_ADVICE[selected.id] : null;
  const event = selected;

  return (
    <motion.div className="slide-up" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <SectionHeader icon={Sparkles} title="Life Event Advisor" subtitle="AI-powered guidance for major financial decisions — personalized to your situation" color="#22c55e" />

      {/* Event Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        {LIFE_EVENTS.map(ev => {
          const EvIcon = ICON_MAP[ev.id] || Sparkles;
          return (
            <motion.div key={ev.id}
              className="card"
              onClick={() => setSelected(selected?.id === ev.id ? null : ev)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              style={{
                cursor: "pointer",
                borderColor: selected?.id === ev.id ? ev.color : `${ev.color}18`,
                background: selected?.id === ev.id ? `${ev.color}0C` : "rgba(255,255,255,0.06)",
                transform: selected?.id === ev.id ? "translateY(-3px)" : "none",
                boxShadow: selected?.id === ev.id ? `0 8px 32px ${ev.glow}` : undefined,
                transition: "all 0.3s ease",
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 14, marginBottom: 12,
                background: `linear-gradient(135deg, ${ev.color}20, ${ev.color}08)`,
                border: `1px solid ${ev.color}25`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <EvIcon size={24} color={ev.color} strokeWidth={1.6} />
              </div>
              <p style={{ fontWeight: 700, fontSize: 14, color: selected?.id === ev.id ? ev.color : "var(--text-secondary)" }}>{ev.title}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4, lineHeight: 1.5 }}>{ev.desc}</p>
              {selected?.id === ev.id && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 10 }}>
                  <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: `${ev.color}18`, color: ev.color, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Check size={12} /> Selected
                  </span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Advisor Panel */}
      <AnimatePresence>
        {event && advice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35 }}
            style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20 }}
          >
            {/* Input Form */}
            <div className="card" style={{ borderColor: `${event.color}20` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                {(() => { const EvIcon = ICON_MAP[event.id] || Sparkles; return <EvIcon size={22} color={event.color} strokeWidth={1.6} />; })()}
                <h3 style={{ fontWeight: 700, fontSize: 15, color: event.color }}>{event.title}</h3>
              </div>
              {[
                { key: "amount", label: event.id === "bonus" ? "Bonus Amount (₹)" : event.id === "inheritance" ? "Inheritance Amount (₹)" : event.id === "home" ? "Property Value (₹)" : "Amount Available (₹)", type: "number" },
                { key: "income", label: "Annual Income (₹)", type: "number" },
                { key: "age", label: "Your Age", type: "number" },
              ].map(({ key, label, type }) => (
                <div key={key} style={{ marginBottom: 10 }}>
                  <label>{label}</label>
                  <input className="inp" type={type} placeholder="Enter value" value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value === "" ? "" : Number(e.target.value) }))} />
                </div>
              ))}
              <div style={{ marginBottom: 14 }}>
                <label>Risk Profile</label>
                <div style={{ display: "flex", gap: 6 }}>
                  {["conservative", "moderate", "aggressive"].map(r => (
                    <button key={r} onClick={() => setForm(p => ({ ...p, riskProfile: r }))}
                      style={{
                        flex: 1, padding: "8px 4px", borderRadius: 8, fontSize: 11, cursor: "pointer", fontWeight: 600,
                        border: `1px solid ${form.riskProfile === r ? event.color : "rgba(255,255,255,0.08)"}`,
                        background: form.riskProfile === r ? `${event.color}15` : "rgba(255,255,255,0.02)",
                        color: form.riskProfile === r ? event.color : "var(--text-muted)",
                      }}>
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Advice Panel */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card" style={{ borderColor: `${event.color}18` }}>
                <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <Briefcase size={16} color={event.color} /> Recommended Deployment Strategy
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {advice.strategy.map((s, i) => {
                    const amount = (form.amount * s.pct) / 100;
                    return (
                      <motion.div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}
                        initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: `${s.color}18`, border: `1px solid ${s.color}25`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 13, color: s.color, flexShrink: 0 }}>
                          {s.pct}%
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{s.label}</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{fmt(amount)}</span>
                          </div>
                          <ProgressBar value={s.pct} color={s.color} />
                          <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>{s.reason}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                <div style={{ marginTop: 14, padding: "10px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 8, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Total amount being deployed</span>
                  <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 16, fontWeight: 700, color: event.color }}>{fmt(form.amount)}</span>
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontWeight: 600, marginBottom: 14, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <Check size={16} color="#22c55e" /> Priority Action Checklist
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {advice.checklist.map((item, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                      style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 8 }}>
                      <div style={{
                        width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                        background: `linear-gradient(135deg, ${event.color}25, ${event.color}10)`,
                        border: `1px solid ${event.color}25`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: "'Poppins',sans-serif", fontSize: 11, fontWeight: 700, color: event.color,
                      }}>{i + 1}</div>
                      <span style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{item}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div style={{ background: `${event.color}08`, border: `1px solid ${event.color}18`, borderRadius: 12, padding: 14 }}>
                <p style={{ fontSize: 12, color: event.color, fontWeight: 600, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                  <AlertTriangle size={14} /> Tax Implication Note
                </p>
                <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.7 }}>
                  {event.id === "bonus" && `Bonus is fully taxable as salary income. At your income level (₹${fmt(form.income)}), TDS will be deducted at your marginal slab rate. Plan investments before year-end to use tax deductions.`}
                  {event.id === "inheritance" && "Inheritance in India is generally not taxed under the Income Tax Act. However, any income generated from inherited assets will be taxable in your hands. Get a legal valuation done."}
                  {event.id === "marriage" && "Wedding gifts from specified relatives are tax-free. Joint home loan: both partners can claim Section 24 interest (₹2L each) and 80C principal repayment."}
                  {event.id === "baby" && "Child's income up to ₹1,500/yr can be clubbed with your income for tax purposes. Start investments in the child's name after they turn 18."}
                  {event.id === "jobchange" && "PF withdrawal before 5 years is taxable. Salary from new employer will be taxed cumulatively — submit Form 12B to new employer for correct TDS."}
                  {event.id === "home" && "Stamp duty and registration charges are not tax-deductible. Home loan principal (80C up to ₹1.5L) and interest (Sec 24, up to ₹2L for self-occupied) are deductible."}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!selected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}
        >
          <MousePointerClick size={48} color="var(--text-muted)" style={{ marginBottom: 12, opacity: 0.5, margin: "0 auto 12px" }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: "var(--text-muted)" }}>Select a life event above to get personalized financial guidance</p>
        </motion.div>
      )}
    </motion.div>
  );
}
