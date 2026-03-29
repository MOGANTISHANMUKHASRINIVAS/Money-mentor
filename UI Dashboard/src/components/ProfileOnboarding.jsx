// @ts-nocheck
import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Brain, ArrowRight, ArrowLeft, LogOut, RefreshCw,
  Flame, BarChart3, Microscope, CheckCircle, User, Wallet, Shield,
} from "lucide-react";
import { saveUserProfile } from "../firebase";

// ─── helpers ────────────────────────────────────────────────────────────────
const inp = {
  width: "100%", padding: "11px 14px", borderRadius: 12, fontSize: 14,
  outline: "none", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(220,38,38,0.22)",
  color: "var(--text-primary)", boxSizing: "border-box", transition: "border-color 0.2s",
};
const inpPre = { ...inp, paddingLeft: 32 };
const labelStyle = {
  display: "inline-block", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em",
  textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 7,
};
const card = {
  background: "rgba(10,10,10,0.88)", backdropFilter: "blur(18px)",
  border: "1px solid rgba(220,38,38,0.2)", borderRadius: 20, padding: "28px 32px",
};

const ReqAsterisk = () => <span style={{ color: "#f87171", marginLeft: 4 }}>*</span>;

function Field({ label: lbl, field, profile, onChange, prefix, placeholder, type = "number", min, max, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
        <div style={labelStyle}>{lbl}{required && <ReqAsterisk />}</div>
        {profile[field] !== "" && profile[field] !== undefined && (
          <span style={{ fontSize: 12, color: "#f87171", fontFamily: "monospace" }}>{prefix}{profile[field]}</span>
        )}
      </div>
      <div style={{ position: "relative" }}>
        {prefix && <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#f87171", fontSize: 13 }}>{prefix}</span>}
        <input
          type={type} placeholder={placeholder} value={profile[field] ?? ""}
          onChange={e => onChange(field, type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
          style={prefix ? inpPre : inp}
          onFocus={e => (e.target.style.borderColor = "rgba(220,38,38,0.7)")}
          onBlur={e => (e.target.style.borderColor = "rgba(220,38,38,0.22)")}
        />
      </div>
      {min !== undefined && max !== undefined && (
        <input type="range" min={min} max={max}
          value={profile[field] === "" || profile[field] === undefined ? min : profile[field]}
          onChange={e => onChange(field, Number(e.target.value))}
          style={{ width: "100%", marginTop: 7, accentColor: "#dc2626" }} />
      )}
    </div>
  );
}

function Chips({ label: lbl, field, options, profile, onChange, multi = false, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={labelStyle}>{lbl}{required && <ReqAsterisk />}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {options.map(opt => {
          const val = typeof opt === "object" ? opt.value : opt;
          const display = typeof opt === "object" ? opt.label : opt;
          const active = multi
            ? (profile[field] || []).includes(val)
            : profile[field] === val;
          return (
            <button key={val} type="button"
              onClick={() => {
                if (multi) {
                  const cur = profile[field] || [];
                  onChange(field, cur.includes(val) ? cur.filter(x => x !== val) : [...cur, val]);
                } else {
                  onChange(field, val);
                }
              }}
              style={{
                padding: "8px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                cursor: "pointer", transition: "all 0.18s", border: "none",
                background: active ? "rgba(185,28,28,0.35)" : "rgba(255,255,255,0.05)",
                color: active ? "#f87171" : "var(--text-muted)",
                outline: active ? "1px solid rgba(220,38,38,0.5)" : "1px solid rgba(255,255,255,0.08)",
              }}>
              {display}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SelectField({ label: lbl, field, options, profile, onChange, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={labelStyle}>{lbl}{required && <ReqAsterisk />}</div>
      <select value={profile[field] ?? ""} onChange={e => onChange(field, e.target.value)}
        style={{ ...inp, appearance: "none", color: profile[field] ? "var(--text-primary)" : "var(--text-muted)" }}>
        <option value="" disabled>Select…</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

// ─── Step definitions ────────────────────────────────────────────────────────
const STEPS = [
  { id: "basics",     icon: User,       color: "#f87171", title: "Basic Info",         subtitle: "Your age, income & expenses" },
  { id: "fire",       icon: Flame,      color: "#f97316", title: "FIRE Planning",      subtitle: "Retirement corpus & timeline" },
  { id: "tax",        icon: BarChart3,  color: "#facc15", title: "Tax Profile",        subtitle: "Salary structure & deductions" },
  { id: "mf",         icon: Microscope, color: "#3b82f6", title: "MF & Investments",   subtitle: "Existing portfolio details" },
  { id: "protection", icon: Shield,     color: "#a855f7", title: "Insurance & Goals",  subtitle: "Coverage & life goals" },
];

const EMPTY = {
  // basics
  age: "", occupation: "", monthlyIncome: "", monthlyExpenses: "", currentSavings: "",
  existingMF: "", existingPPF: "", existingEPF: "", riskTolerance: "",
  // fire
  targetRetireAge: "", desiredMonthlyCorpus: "", inflationRate: "6", postRetireReturn: "7",
  salaryGrowth: "10", sipCategory: [], retireLocation: "", hasDependents: [],
  // tax
  baseSalary: "", hra: "", investment80c: "", nps80ccd: "", homeLoanInterest: "",
  section80D: "", otherDeductions: "", taxRegimePref: "",
  // mf
  numFunds: "", holdsStocks: "", fundCategories: [], largeCapOverlap: "", xirr: "",
  preferredAMC: [], directOrRegular: "", investmentMode: "", rebalanceFreq: "",
  // protection
  lifeInsuranceCover: "", healthInsuranceCover: "", dependents: "", hasTerm: "",
  primaryGoal: "", secondaryGoals: [], horizon: "", sipRange: "",
};

const REQUIRED_MAP = {
  0: ["age", "occupation", "monthlyIncome", "monthlyExpenses", "currentSavings", "existingMF", "existingPPF", "existingEPF", "riskTolerance"],
  1: ["targetRetireAge", "desiredMonthlyCorpus", "inflationRate", "postRetireReturn", "salaryGrowth", "sipCategory", "retireLocation", "hasDependents"],
  2: ["baseSalary", "hra", "investment80c", "nps80ccd", "homeLoanInterest", "section80D", "otherDeductions", "taxRegimePref"],
  3: ["numFunds", "holdsStocks", "fundCategories", "largeCapOverlap", "xirr", "preferredAMC", "directOrRegular", "investmentMode", "rebalanceFreq"],
  4: ["lifeInsuranceCover", "healthInsuranceCover", "dependents", "hasTerm", "primaryGoal", "secondaryGoals", "horizon", "sipRange"]
};

export default function ProfileOnboarding({ session, onComplete, onLogout }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (field, value) => setProfile(p => ({ ...p, [field]: value }));

  const validateCurrentStep = () => {
    const requiredFields = REQUIRED_MAP[step] || [];
    for (const f of requiredFields) {
      const val = profile[f];
      if (val === "" || val === undefined || val === null || (Array.isArray(val) && val.length === 0)) {
        return false;
      }
    }
    return true;
  };

  const next = () => {
    setError("");
    if (!validateCurrentStep()) {
      setError("Please fill in all required fields (*) before proceeding.");
      return;
    }
    setStep(s => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => { setError(""); setStep(s => Math.max(s - 1, 0)); };

  const handleSubmit = async () => {
    setError("");
    if (!validateCurrentStep()) {
      setError("Please fill in all required fields (*) before submitting.");
      return;
    }

    setLoading(true);
    const payload = {
      firstName: session.firstName, lastName: session.lastName, email: session.email,
      financialProfile: profile, profileComplete: true,
    };
    try {
      if (session.uid) {
        await saveUserProfile(session.uid, payload);
      } else {
        throw new Error("no uid");
      }
    } catch {
      try {
        localStorage.setItem(`mm-profile-${session.email}`, JSON.stringify(payload));
      } catch { /* ignore */ }
    }
    setLoading(false);
    onComplete({ financialProfile: profile });
  };

  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(145deg,#0a0a0a 0%,#1a0505 40%,#0d0d0d 100%)", display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 20px" }}>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", background: "radial-gradient(ellipse 70% 50% at 20% 0%,rgba(185,28,28,0.12) 0%,transparent 55%)" }} />

      <Motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 780 }}>

        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#b91c1c,#7f1d1d)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 17, color: "#fff" }}>₹</div>
            <div>
              <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 14, color: "var(--text-primary)" }}>Money Mentor</p>
              <p style={{ fontSize: 11, color: "var(--text-muted)" }}>AI Finance Platform</p>
            </div>
          </div>
          <button type="button" onClick={onLogout} style={{ background: "none", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 10, padding: "7px 14px", color: "var(--text-muted)", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <LogOut size={13} /> Sign out
          </button>
        </div>

        {/* Welcome */}
        <div style={{ ...card, marginBottom: 18, textAlign: "center", padding: "22px 28px" }}>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
            Welcome, {session.firstName}! Let's build your financial profile.
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>
            Answer {STEPS.length} quick sections so Money Mentor can generate your personalised FIRE plan, tax optimisation, and MF X-Ray.
          </p>
        </div>

        {/* Step pills */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, overflowX: "auto", paddingBottom: 4 }}>
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const done = i < step;
            const active = i === step;
            return (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", borderRadius: 20, flexShrink: 0, background: active ? "rgba(185,28,28,0.2)" : done ? "rgba(34,197,94,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${active ? "rgba(220,38,38,0.5)" : done ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.08)"}`, cursor: done ? "pointer" : "default" }} onClick={() => done && setStep(i)}>
                {done ? <CheckCircle size={14} color="#4ade80" /> : <Icon size={14} color={active ? s.color : "var(--text-muted)"} />}
                <span style={{ fontSize: 12, fontWeight: 600, color: active ? s.color : done ? "#4ade80" : "var(--text-muted)" }}>{s.title}</span>
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 4, marginBottom: 20, overflow: "hidden" }}>
          <Motion.div animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} style={{ height: "100%", background: "linear-gradient(90deg,#b91c1c,#f87171)", borderRadius: 4 }} />
        </div>

        {/* Step card */}
        <AnimatePresence mode="wait">
          <Motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} style={card}>

            {(() => { const S = STEPS[step]; const Icon = S.icon; return (
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, paddingBottom: 18, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${S.color}18`, border: `1px solid ${S.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={20} color={S.color} />
                </div>
                <div>
                  <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 16, color: "var(--text-primary)" }}>{S.title}</p>
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{S.subtitle}</p>
                </div>
                <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-muted)" }}>{step + 1} / {STEPS.length}</span>
              </div>
            ); })()}

            {/* ── Step 0: Basics ── */}
            {step === 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
                <div>
                  <Field label="Your Age" field="age" profile={profile} onChange={onChange} placeholder="e.g. 34" min={18} max={70} required />
                  <SelectField label="Occupation" field="occupation" profile={profile} onChange={onChange} required options={["Salaried – Private", "Salaried – Government", "Self-Employed", "Business Owner", "Freelancer", "Retired"]} />
                  <Field label="Monthly Take-Home Income" field="monthlyIncome" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 200000" required />
                  <Field label="Monthly Expenses (all-in)" field="monthlyExpenses" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 80000" required />
                </div>
                <div>
                  <Field label="Current Liquid Savings" field="currentSavings" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 500000" required />
                  <Field label="Existing MF Investments" field="existingMF" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 1800000" required />
                  <Field label="PPF Balance" field="existingPPF" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 600000" required />
                  <Field label="EPF / NPS Balance" field="existingEPF" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 400000" required />
                  <Chips label="Risk Tolerance" field="riskTolerance" profile={profile} onChange={onChange} required options={["Conservative", "Moderate", "Aggressive", "Very Aggressive"]} />
                </div>
              </div>
            )}

            {/* ── Step 1: FIRE ── */}
            {step === 1 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
                <div>
                  <Field label="Target Retirement Age" field="targetRetireAge" profile={profile} onChange={onChange} placeholder="e.g. 50" min={35} max={70} required />
                  <Field label="Desired Monthly Corpus Draw" field="desiredMonthlyCorpus" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 150000" required />
                  <Field label="Assumed Inflation Rate (%)" field="inflationRate" profile={profile} onChange={onChange} placeholder="e.g. 6" min={3} max={12} required />
                  <Field label="Expected Post-Retirement Return (%)" field="postRetireReturn" profile={profile} onChange={onChange} placeholder="e.g. 7" min={4} max={12} required />
                </div>
                <div>
                  <Field label="Expected Annual Salary Growth (%)" field="salaryGrowth" profile={profile} onChange={onChange} placeholder="e.g. 10" min={0} max={30} required />
                  <Chips label="Preferred SIP Categories" field="sipCategory" profile={profile} onChange={onChange} multi required options={["Large Cap", "Mid Cap", "Small Cap", "Flexi Cap", "ELSS", "Index Fund", "Debt", "Hybrid"]} />
                  <SelectField label="Retirement Location" field="retireLocation" profile={profile} onChange={onChange} required options={["Metro City", "Tier-2 City", "Tier-3 / Town", "Abroad"]} />
                  <Chips label="Do you have dependents?" field="hasDependents" profile={profile} onChange={onChange} multi required options={["Spouse", "Children", "Parents", "None"]} />
                </div>
              </div>
            )}

            {/* ── Step 2: Tax ── */}
            {step === 2 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
                <div>
                  <Field label="Annual Base Salary (CTC)" field="baseSalary" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 1800000" required />
                  <Field label="HRA Component (annual)" field="hra" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 360000" required />
                  <Field label="80C Investments (annual)" field="investment80c" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 150000" required />
                  <Field label="NPS Contribution 80CCD(1B)" field="nps80ccd" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 50000" required />
                </div>
                <div>
                  <Field label="Home Loan Interest (annual)" field="homeLoanInterest" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 40000" required />
                  <Field label="Health Insurance Premium 80D" field="section80D" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 25000" required />
                  <Field label="Other Deductions (LTA, Prof Tax etc.)" field="otherDeductions" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 20000" required />
                  <Chips label="Current Tax Regime" field="taxRegimePref" profile={profile} onChange={onChange} required options={["Old Regime", "New Regime", "Not Sure"]} />
                </div>
              </div>
            )}

            {/* ── Step 3: MF X-Ray ── */}
            {step === 3 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
                <div>
                  <Field label="Number of Mutual Funds held" field="numFunds" profile={profile} onChange={onChange} placeholder="e.g. 6" min={1} max={30} required />
                  <Chips label="Do you hold Stocks directly?" field="holdsStocks" profile={profile} onChange={onChange} required options={["Yes — NSE/BSE", "Yes — US stocks", "No"]} />
                  <Chips label="Fund Categories in Portfolio" field="fundCategories" profile={profile} onChange={onChange} multi required options={["Large Cap", "Mid Cap", "Small Cap", "Flexi Cap", "ELSS", "Index", "Sectoral", "Debt", "Hybrid", "International"]} />
                  <Field label="Approx. Portfolio XIRR (%)" field="xirr" profile={profile} onChange={onChange} placeholder="e.g. 14.5" required />
                  <Chips label="Direct or Regular Plans?" field="directOrRegular" profile={profile} onChange={onChange} required options={["Direct", "Regular", "Mix of Both"]} />
                </div>
                <div>
                  <Chips label="AMCs you invest with" field="preferredAMC" profile={profile} onChange={onChange} multi required options={["Mirae", "HDFC", "SBI", "Axis", "Parag Parikh", "Nippon", "Kotak", "DSP", "UTI", "ICICI Pru"]} />
                  <Chips label="Large-cap overlap concern?" field="largeCapOverlap" profile={profile} onChange={onChange} required options={["Yes – significant", "Some overlap", "No overlap", "Not sure"]} />
                  <SelectField label="How do you invest?" field="investmentMode" profile={profile} onChange={onChange} required options={["SIP only", "Lump sum only", "Both SIP & Lump sum", "Through advisor"]} />
                  <Chips label="Rebalancing frequency" field="rebalanceFreq" profile={profile} onChange={onChange} required options={["Monthly", "Quarterly", "Annually", "Never"]} />
                </div>
              </div>
            )}

            {/* ── Step 4: Protection & Goals ── */}
            {step === 4 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" }}>
                <div>
                  <Field label="Life Insurance Cover" field="lifeInsuranceCover" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 10000000" required />
                  <Field label="Health Insurance Cover" field="healthInsuranceCover" prefix="₹" profile={profile} onChange={onChange} placeholder="e.g. 500000" required />
                  <Field label="Number of Dependents" field="dependents" profile={profile} onChange={onChange} placeholder="e.g. 2" min={0} max={10} required />
                  <Chips label="Do you have term insurance?" field="hasTerm" profile={profile} onChange={onChange} required options={["Yes", "No", "Planning to buy"]} />
                </div>
                <div>
                  <SelectField label="Primary Financial Goal" field="primaryGoal" profile={profile} onChange={onChange} required options={["FIRE / Early Retirement", "Wealth Creation", "Child Education", "House Purchase", "Emergency Fund", "Tax Saving", "Debt Repayment"]} />
                  <Chips label="Secondary Goals" field="secondaryGoals" profile={profile} onChange={onChange} multi required options={["Travel", "Car", "Wedding", "Business", "Charity", "Legacy"]} />
                  <Field label="Investment Horizon (years)" field="horizon" profile={profile} onChange={onChange} placeholder="e.g. 16" min={1} max={40} required />
                  <Chips label="Preferred SIP Amount Range" field="sipRange" profile={profile} onChange={onChange} required options={["< ₹5K", "₹5K–15K", "₹15K–50K", "₹50K–1L", "> ₹1L"]} />
                </div>
              </div>
            )}

            {error && <p style={{ fontSize: 13, color: "#f87171", marginTop: 8, padding: 10, background: "rgba(239,68,68,0.1)", borderRadius: 8, textAlign: "center" }}>{error}</p>}

            {/* Nav buttons */}
            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              {step > 0 && (
                <button type="button" onClick={back} style={{ flex: 1, padding: "13px 20px", borderRadius: 12, border: "1px solid rgba(220,38,38,0.25)", background: "transparent", color: "var(--text-muted)", cursor: "pointer", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <ArrowLeft size={16} /> Back
                </button>
              )}
              {step < STEPS.length - 1 ? (
                <button type="button" onClick={next} style={{ flex: 3, padding: "13px 20px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#b91c1c,#7f1d1d)", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 6px 20px rgba(185,28,28,0.3)" }}>
                  Next: {STEPS[step + 1].title} <ArrowRight size={16} />
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} disabled={loading} style={{ flex: 3, padding: "13px 20px", borderRadius: 12, border: "none", background: loading ? "rgba(255,255,255,0.06)" : "linear-gradient(135deg,#b91c1c,#7f1d1d)", color: loading ? "var(--text-muted)" : "#fff", cursor: loading ? "not-allowed" : "pointer", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: loading ? "none" : "0 6px 20px rgba(185,28,28,0.3)" }}>
                  {loading ? <><RefreshCw size={16} style={{ animation: "spin 1s linear infinite" }} /> Saving…</> : <><CheckCircle size={16} /> Open My Dashboard</>}
                </button>
              )}
            </div>
          </Motion.div>
        </AnimatePresence>

        <p style={{ textAlign: "center", fontSize: 11, color: "var(--text-muted)", marginTop: 16 }}>
          All details are stored securely. Money Mentor does not share data with third parties.
        </p>
      </Motion.div>
    </div>
  );
}
