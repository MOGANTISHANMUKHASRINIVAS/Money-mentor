import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, TrendingUp, Sparkles, TrendingDown } from "lucide-react";
import DonutChart from "./DonutChart";

function formatCurrency(val) {
  const abs = Math.abs(val);
  if (abs >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function AnimatedNumber({ value, formatter, delay = 0 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 1000;
    const raf = (now) => {
      const elapsed = now - start - delay;
      if (elapsed < 0) { requestAnimationFrame(raf); return; }
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [value, delay]);
  return <>{formatter(display)}</>;
}

const STAT_ICONS = { invested: Wallet, value: TrendingUp, profit: Sparkles, loss: TrendingDown };

function StatCard({ label, value, subLabel, highlight, delay, iconKey }) {
  const IconComp = STAT_ICONS[iconKey] || Wallet;
  return (
    <motion.div
      className="rounded-2xl p-5 relative overflow-hidden"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay / 1000, duration: 0.4 }}
      style={{
        background: highlight === "gold"
          ? "linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(99,102,241,0.04) 100%)"
          : "var(--surface-2)",
        border: `1px solid ${highlight === "gold" ? "rgba(99,102,241,0.25)" : "var(--border)"}`,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>
          {label}
        </span>
        <IconComp size={18} color={highlight === "green" ? "#4ade80" : highlight === "red" ? "#f87171" : highlight === "gold" ? "var(--gold)" : "var(--text-muted)"} strokeWidth={1.6} />
      </div>
      <div className="text-2xl font-bold" style={{
        fontFamily: "'DM Mono', monospace",
        color: highlight === "green" ? "#4ade80" : highlight === "red" ? "#f87171" : highlight === "gold" ? "var(--gold)" : "var(--text-primary)",
      }}>
        <AnimatedNumber value={value} formatter={formatCurrency} delay={delay} />
      </div>
      {subLabel && (
        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{subLabel}</p>
      )}
    </motion.div>
  );
}

export default function Results({ result, fundMeta }) {
  if (!result) return null;

  const { totalInvested, currentValue, profitLoss, profitLossPercent, latestNAV, totalUnits, actualMonths, monthlyBreakdown } = result;
  const isProfit = profitLoss >= 0;
  const [showTable, setShowTable] = useState(false);

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
      {fundMeta && (
        <div className="rounded-xl px-4 py-3 flex items-center justify-between gap-2" style={{ background: "rgba(99,102,241,0.06)", border: "1px solid var(--border)" }}>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{fundMeta.schemeName}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Latest NAV: <span style={{ color: "var(--gold)", fontFamily: "'DM Mono', monospace" }}>₹{latestNAV.toFixed(4)}</span>
              &nbsp;·&nbsp; Units Accumulated: <span style={{ color: "var(--text-secondary)", fontFamily: "'DM Mono', monospace" }}>{totalUnits.toFixed(3)}</span>
            </p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-lg flex-shrink-0 font-medium`} style={{
            background: isProfit ? "rgba(74,222,128,0.1)" : "rgba(248,113,113,0.1)",
            color: isProfit ? "#4ade80" : "#f87171",
            border: `1px solid ${isProfit ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)"}`,
          }}>
            {isProfit ? "▲" : "▼"} {Math.abs(profitLossPercent).toFixed(2)}%
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Total Invested" value={totalInvested} subLabel={`${actualMonths} installments`} delay={0} iconKey="invested" />
        <StatCard label="Current Value" value={currentValue} highlight="gold" delay={100} iconKey="value" />
        <StatCard
          label={isProfit ? "Total Profit" : "Total Loss"}
          value={Math.abs(profitLoss)}
          subLabel={`${isProfit ? "+" : "-"}${Math.abs(profitLossPercent).toFixed(2)}% returns`}
          highlight={isProfit ? "green" : "red"}
          delay={200}
          iconKey={isProfit ? "profit" : "loss"}
        />
      </div>

      <motion.div className="rounded-2xl p-5 flex flex-col items-center place-content-center" 
        initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}
        style={{ background: "var(--surface-2)", border: "1px solid var(--border)", minHeight: "300px" }}>
        <DonutChart invested={totalInvested} returns={profitLoss} size={220} />
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.4 }}>
        <button
          onClick={() => setShowTable(!showTable)}
          className="flex items-center gap-2 text-xs font-medium tracking-widest uppercase transition-colors"
          style={{ color: showTable ? "var(--gold)" : "var(--text-muted)" }}
        >
          <svg className="w-3.5 h-3.5 transition-transform" style={{ transform: showTable ? "rotate(90deg)" : "rotate(0deg)" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Monthly Breakdown ({monthlyBreakdown.length} entries)
        </button>

        <AnimatePresence>
          {showTable && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: "auto", opacity: 1 }} 
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-3 rounded-xl overflow-hidden" 
              style={{ border: "1px solid var(--border)" }}
            >
              <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-xs" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--surface)", position: "sticky", top: 0 }}>
                    {["Month", "NAV (₹)", "Units", "Cum. Units", "Value (₹)"].map((h) => (
                      <th key={h} className="px-3 py-2.5 text-left font-medium tracking-wider uppercase" style={{ color: "var(--text-muted)", fontSize: "10px", borderBottom: "1px solid var(--border)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthlyBreakdown.map((row, i) => (
                    <tr
                      key={i}
                      style={{ borderBottom: "1px solid rgba(99,102,241,0.05)", background: i % 2 === 0 ? "transparent" : "rgba(99,102,241,0.02)" }}
                    >
                      <td className="px-3 py-2" style={{ color: "var(--text-secondary)" }}>{row.month}</td>
                      <td className="px-3 py-2" style={{ color: "var(--text-primary)", fontFamily: "'DM Mono', monospace" }}>{row.nav.toFixed(2)}</td>
                      <td className="px-3 py-2" style={{ color: "var(--text-secondary)", fontFamily: "'DM Mono', monospace" }}>{row.units.toFixed(3)}</td>
                      <td className="px-3 py-2" style={{ color: "var(--text-secondary)", fontFamily: "'DM Mono', monospace" }}>{row.cumUnits.toFixed(3)}</td>
                      <td className="px-3 py-2" style={{ color: "var(--gold)", fontFamily: "'DM Mono', monospace" }}>{row.cumValue.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
