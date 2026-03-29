import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle, AlertTriangle, ArrowRight, ClipboardList } from "lucide-react";
import ProjectionChart from "./ProjectionChart";
import { fetchLiveFunds } from "../sip-utils/geminiApi";

export default function AdvisorReport({ report, profile, onSelectFund }) {
  if (!report) return null;

  const {
    financialHealth,
    categoryValidation,
    strategy,
    projections,
    riskExplanation,
    actionPlan
  } = report;

  const [liveFunds, setLiveFunds] = useState([]);
  const [loadingFunds, setLoadingFunds] = useState(true);

  useEffect(() => {
    let active = true;
    setLoadingFunds(true);
    fetchLiveFunds(profile, strategy).then(funds => {
      if (active) {
        setLiveFunds(funds);
        setLoadingFunds(false);
      }
    });
    return () => { active = false; };
  }, [profile, strategy]);

  const getFormat = (val) => `₹${val.toLocaleString("en-IN")}`;

  return (
    <motion.div className="space-y-8 slide-up" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      {/* 1. Profile Summary & Financial Health */}
      <motion.div className="card" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1, duration: 0.3 }}>
        <h3 className="text-sm font-medium tracking-widest uppercase mb-4" style={{ color: "var(--text-muted)" }}>1. Financial Profile</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <span className="block text-xs text-zinc-500 mb-1">Risk Capacity</span>
            <span className={`font-bold ${financialHealth.riskCapacity === "High" ? "text-green-400" : financialHealth.riskCapacity === "Medium" ? "text-yellow-400" : "text-red-400"}`}>{financialHealth.riskCapacity}</span>
          </div>
          <div>
            <span className="block text-xs text-zinc-500 mb-1">Disposable</span>
            <span className="font-mono">{getFormat(financialHealth.disposableIncome)}</span>
          </div>
          <div>
            <span className="block text-xs text-zinc-500 mb-1">Goal</span>
            <span>{profile.goal}</span>
          </div>
          <div>
            <span className="block text-xs text-zinc-500 mb-1">Horizon</span>
            <span>{profile.horizon} Yrs</span>
          </div>
        </div>

        <div className="flex gap-3 items-start p-4 rounded-xl" style={{
          background: financialHealth.isSipAffordable ? "rgba(74,222,128,0.05)" : "rgba(248,113,113,0.05)",
          border: `1px solid ${financialHealth.isSipAffordable ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)"}`
        }}>
          {financialHealth.isSipAffordable ? <CheckCircle size={18} color="#4ade80" /> : <AlertTriangle size={18} color="#f87171" />}
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-primary)" }}>{financialHealth.affordabilityMessage}</p>
        </div>
      </motion.div>

      {/* 2 & 3. Category Validation */}
      <motion.div className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.3 }}>
        <h3 className="text-sm font-medium tracking-widest uppercase mb-4" style={{ color: "var(--text-muted)" }}>2. Fund Category Review</h3>

        {!categoryValidation.isValid ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 p-3 rounded-lg text-center opacity-50 line-through" style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}>{profile.preferredCategory}</div>
              <ArrowRight size={20} color="var(--gold)" />
              <div className="flex-1 p-3 rounded-lg text-center font-bold" style={{ background: "rgba(99,102,241,0.1)", color: "var(--gold)", border: "1px solid var(--gold)" }}>{categoryValidation.recommendedCategory}</div>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              <strong>AI Suggestion:</strong> {categoryValidation.reason}
            </p>
          </div>
        ) : (
          <div className="flex gap-3 items-start p-4 rounded-xl" style={{ background: "rgba(99,102,241,0.05)", border: "1px solid var(--border)" }}>
            <CheckCircle size={18} color="#4ade80" />
            <div>
              <p className="font-bold mb-1" style={{ color: "var(--gold)" }}>{categoryValidation.recommendedCategory} Category Verified</p>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{categoryValidation.reason}</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* 4. Settings & 5. Strategy */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div className="card" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.3 }}>
          <h3 className="text-sm font-medium tracking-widest uppercase mb-4" style={{ color: "var(--text-muted)" }}>3. Allocation Strategy</h3>
          <div className="space-y-4">
            {strategy.allocation.map(alloc => (
              <div key={alloc.name}>
                <div className="flex justify-between text-sm mb-2">
                  <span>{alloc.name}</span>
                  <span className="font-bold">{alloc.percent}%</span>
                </div>
                <div className="h-2 rounded-full w-full bg-zinc-800 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${alloc.percent}%`, background: alloc.color }}></div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.3 }}>
          <h3 className="text-sm font-medium tracking-widest uppercase mb-4" style={{ color: "var(--text-muted)" }}>4. Suggested Fund Types</h3>
          <div className="space-y-4">
            {loadingFunds ? (
              <div className="flex flex-col gap-4">
                {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-[20px] shimmer" style={{ background: "var(--surface-2)" }}></div>)}
              </div>
            ) : (
              liveFunds.map((type, i) => (
                <button
                  key={i}
                  onClick={() => onSelectFund && onSelectFund(type)}
                  className="w-full text-left p-4 rounded-[20px] flex items-center gap-4 cursor-pointer transition-all border border-transparent group"
                  style={{ background: "var(--surface-2)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.25)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "var(--surface-2)"; e.currentTarget.style.borderColor = "transparent"; }}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0" style={{ background: "rgba(99,102,241,0.15)", color: "var(--text-primary)" }}>{i + 1}</div>
                  <span className="text-[15px] font-medium leading-snug group-hover:text-[var(--gold)] transition-colors" style={{ color: "var(--text-primary)" }}>{type}</span>
                </button>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* 7. Projections */}
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.3 }}>
        <h3 className="text-sm font-medium tracking-widest uppercase mb-4" style={{ color: "var(--text-muted)" }}>5. Expected Returns ({profile.horizon} Years)</h3>
        <ProjectionChart
          chartData={projections.chartData}
          scenarios={projections.scenarios}
          totalInvested={projections.totalInvested}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="card flex flex-col items-center justify-center p-4 text-center" style={{ borderTop: "3px solid #60a5fa" }}>
            <span className="block text-xs text-zinc-400 mb-1 font-bold">Conservative ({projections.scenarios.Conservative.rate}%)</span>
            <span className="font-mono text-2xl text-[#60a5fa] font-bold">{getFormat(Math.round(projections.scenarios.Conservative.value))}</span>
          </div>
          <div className="card flex flex-col items-center justify-center p-4 text-center" style={{ borderTop: "3px solid #6366F1" }}>
            <span className="block text-xs text-zinc-300 mb-1 font-bold">Moderate ({projections.scenarios.Moderate.rate}%)</span>
            <span className="font-mono text-2xl text-[#6366F1] font-bold">{getFormat(Math.round(projections.scenarios.Moderate.value))}</span>
          </div>
          <div className="card flex flex-col items-center justify-center p-4 text-center" style={{ borderTop: "3px solid #4ade80" }}>
            <span className="block text-xs text-zinc-400 mb-1 font-bold">Aggressive ({projections.scenarios.Aggressive.rate}%)</span>
            <span className="font-mono text-2xl text-[#4ade80] font-bold">{getFormat(Math.round(projections.scenarios.Aggressive.value))}</span>
          </div>
        </div>
      </motion.div>

      {/* 8, 9, 10. Risk & Action Plan */}
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <motion.div className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.3 }}>
          <h3 className="text-sm font-medium tracking-widest uppercase mb-4 flex items-center gap-2" style={{ color: "#f87171" }}>
            <AlertTriangle size={14} /> Risk & Volatility
          </h3>
          <p className="text-sm leading-relaxed text-zinc-300">{riskExplanation}</p>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.3 }}>
          <h3 className="text-sm font-medium tracking-widest uppercase mb-4 flex items-center gap-2" style={{ color: "var(--gold)" }}>
            <ClipboardList size={14} /> Action Plan
          </h3>
          <ul className="space-y-3 text-sm">
            {actionPlan.map((action, i) => (
              <li key={i} className="flex gap-3">
                <span style={{ color: "var(--gold)" }}>→</span>
                <span className="text-zinc-300">{action}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </motion.div>
  );
}
