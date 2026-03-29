import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, ArrowRight } from "lucide-react";

const GOALS = ["Wealth Creation", "Retirement", "Child Education", "House Down Payment", "Emergency Fund", "Tax Saving"];

const InputGroup = ({ label, type = "number", field, min, max, prefix = "", placeholder = "", profile, handleChange }) => (
  <div className="mb-4">
    <div className="flex items-baseline justify-between mb-2">
      <label className="text-xs font-medium tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>
        {label}
      </label>
      <span className="text-sm font-semibold" style={{ color: "var(--gold)", fontFamily: "'DM Mono', monospace" }}>
        {prefix}{profile[field]}
      </span>
    </div>
    <div className="relative">
      {prefix && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium" style={{ color: "var(--gold)" }}>{prefix}</span>}
      <input
        type={type}
        placeholder={placeholder}
        value={profile[field]}
        onChange={(e) => {
          let val = e.target.value;
          if (type === "number") {
             val = val === "" ? "" : Number(val);
          }
          handleChange(field, val);
        }}
        className="w-full pl-8 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          color: "var(--text-primary)",
          fontFamily: type === "number" ? "'DM Mono', monospace" : "inherit",
        }}
        onFocus={(e) => { e.target.style.borderColor = "var(--gold)"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.12)"; }}
        onBlur={(e) => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
      />
    </div>
    {min !== undefined && max !== undefined && (
      <input
        type="range"
        min={min}
        max={max}
        value={profile[field] === "" ? min : profile[field]}
        onChange={(e) => handleChange(field, Number(e.target.value))}
        className="mt-2"
      />
    )}
  </div>
);

export default function ProfileForm({ onAnalyze }) {
  const [profile, setProfile] = useState({
    age: "",
    income: "",
    expenses: "",
    savings: "",
    riskTolerance: "",
    goal: "",
    horizon: "",
    sipAmount: "",
    preferredCategory: "",
  });

  const handleChange = (field, value) => {
    setProfile(p => ({ ...p, [field]: value }));
  };

  const handleAnalyze = () => {
    if (Object.values(profile).some(v => v === "" || v === undefined)) return;
    onAnalyze(profile);
  };

  return (
    <motion.div 
      className="rounded-2xl p-5 sm:p-6" 
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <Brain size={22} color="var(--gold)" strokeWidth={1.8} /> Evaluate Financial Profile
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
        <div>
          <InputGroup label="Age" field="age" min={18} max={80} placeholder="e.g. 30" profile={profile} handleChange={handleChange} />
          <InputGroup label="Monthly Income" field="income" prefix="₹" min={10000} max={1000000} placeholder="e.g. 100000" profile={profile} handleChange={handleChange} />
          <InputGroup label="Monthly Expenses" field="expenses" prefix="₹" min={5000} max={500000} placeholder="e.g. 40000" profile={profile} handleChange={handleChange} />
          <InputGroup label="Current Savings" field="savings" prefix="₹" placeholder="e.g. 150000" profile={profile} handleChange={handleChange} />
          
          <div className="mb-4 mt-6">
            <label className="text-xs font-medium tracking-widest uppercase mb-3 block" style={{ color: "var(--text-muted)" }}>Risk Tolerance</label>
            <div className="flex bg-[var(--surface-2)] rounded-xl p-1 border border-[var(--border)]">
              {["Low", "Medium", "High"].map(level => (
                <button
                  key={level}
                  onClick={() => handleChange("riskTolerance", level)}
                  className="flex-1 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: profile.riskTolerance === level ? "rgba(99,102,241,0.15)" : "transparent",
                    color: profile.riskTolerance === level ? "var(--gold)" : "var(--text-muted)",
                  }}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4">
            <label className="text-xs font-medium tracking-widest uppercase mb-2 block" style={{ color: "var(--text-muted)" }}>Investment Goal</label>
            <select
              value={profile.goal}
              onChange={(e) => handleChange("goal", e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all appearance-none"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: profile.goal === "" ? "var(--text-muted)" : "var(--text-primary)" }}
            >
              <option value="" disabled>Select your goal</option>
              {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <InputGroup label="Horizon (Years)" field="horizon" min={1} max={30} placeholder="e.g. 10" profile={profile} handleChange={handleChange} />
          <InputGroup label="Preferred SIP Amount" field="sipAmount" prefix="₹" min={500} max={profile.income || 100000} placeholder="e.g. 10000" profile={profile} handleChange={handleChange} />

          <div className="mb-4 mt-6">
            <label className="text-xs font-medium tracking-widest uppercase mb-3 block" style={{ color: "var(--text-muted)" }}>Preferred Fund Category</label>
            <div className="grid grid-cols-3 gap-2">
              {["Equity", "Debt", "Hybrid"].map(cat => (
                 <button
                 key={cat}
                 onClick={() => handleChange("preferredCategory", cat)}
                 className="py-3 px-2 rounded-xl text-xs font-semibold uppercase transition-all"
                 style={{
                   background: profile.preferredCategory === cat ? "var(--surface-2)" : "transparent",
                   border: `1px solid ${profile.preferredCategory === cat ? "var(--gold)" : "var(--border)"}`,
                   color: profile.preferredCategory === cat ? "var(--gold)" : "var(--text-secondary)",
                 }}
               >
                 {cat}
               </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleAnalyze}
        className="w-full mt-6 py-4 rounded-xl font-bold text-sm tracking-wider uppercase transition-all"
        style={{
          background: "linear-gradient(135deg, #6366F1 0%, #0EA5E9 50%, #6366F1 100%)",
          color: "#fff",
          backgroundSize: "200% 100%",
        }}
        onMouseEnter={(e) => e.target.style.backgroundPosition = "right center"}
        onMouseLeave={(e) => e.target.style.backgroundPosition = "left center"}
      >
        <span className="flex items-center justify-center gap-2">
          Generate AI Strategy
          <ArrowRight size={16} />
        </span>
      </button>
    </motion.div>
  );
}
