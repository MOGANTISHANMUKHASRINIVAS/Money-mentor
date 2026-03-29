import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
const PRESETS_AMOUNT = [500, 1000, 2000, 5000, 10000];
const PRESETS_DURATION = [12, 24, 36, 60, 120];

function formatInr(val) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`;
  return `₹${val}`;
}

export default function SIPInputs({ amount, setAmount, duration, setDuration, onCalculate, loading, disabled }) {
  const amountNum = parseInt(amount) || 0;
  const durationNum = parseInt(duration) || 0;
  const valid = amountNum >= 100 && durationNum >= 1;

  return (
    <motion.div className="space-y-8" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
      {/* Monthly Investment */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <label className="text-xs font-medium tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>
            Monthly Investment
          </label>
          <span className="text-lg font-semibold" style={{ color: "var(--gold)", fontFamily: "'DM Mono', monospace" }}>
            {amountNum > 0 ? `₹${amountNum.toLocaleString("en-IN")}` : "—"}
          </span>
        </div>

        <div className="relative mb-4">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium" style={{ color: "var(--gold)" }}>₹</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="5000"
            min="100"
            max="1000000"
            className="w-full pl-8 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all"
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
              fontFamily: "'DM Mono', monospace",
            }}
            onFocus={(e) => { e.target.style.borderColor = "var(--gold)"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.12)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
          />
        </div>

        <input
          type="range"
          min="500"
          max="100000"
          step="500"
          value={Math.min(amountNum || 500, 100000)}
          onChange={(e) => setAmount(e.target.value)}
        />
        <div className="flex justify-between mt-1">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>₹500</span>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>₹1L</span>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {PRESETS_AMOUNT.map((p) => (
            <button
              key={p}
              onClick={() => setAmount(String(p))}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: amountNum === p ? "rgba(99,102,241,0.15)" : "var(--surface-2)",
                border: `1px solid ${amountNum === p ? "var(--gold)" : "var(--border)"}`,
                color: amountNum === p ? "var(--gold)" : "var(--text-secondary)",
              }}
            >
              {formatInr(p)}
            </button>
          ))}
        </div>
      </div>

      {/* Duration */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <label className="text-xs font-medium tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>
            Duration
          </label>
          <span className="text-lg font-semibold" style={{ color: "var(--gold)", fontFamily: "'DM Mono', monospace" }}>
            {durationNum > 0 ? `${durationNum} months` : "—"}
          </span>
        </div>

        <div className="relative mb-4">
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="36"
            min="1"
            max="360"
            className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all"
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
              fontFamily: "'DM Mono', monospace",
            }}
            onFocus={(e) => { e.target.style.borderColor = "var(--gold)"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.12)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs" style={{ color: "var(--text-muted)" }}>months</span>
        </div>

        <input
          type="range"
          min="1"
          max="240"
          step="1"
          value={Math.min(durationNum || 1, 240)}
          onChange={(e) => setDuration(e.target.value)}
        />
        <div className="flex justify-between mt-1">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>1 mo</span>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>20 yr</span>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {PRESETS_DURATION.map((p) => (
            <button
              key={p}
              onClick={() => setDuration(String(p))}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: durationNum === p ? "rgba(99,102,241,0.15)" : "var(--surface-2)",
                border: `1px solid ${durationNum === p ? "var(--gold)" : "var(--border)"}`,
                color: durationNum === p ? "var(--gold)" : "var(--text-secondary)",
              }}
            >
              {p < 12 ? `${p}M` : `${p / 12}Y`}
            </button>
          ))}
        </div>
      </div>

      {/* Calculate button */}
      <button
        onClick={onCalculate}
        disabled={disabled || loading || !valid}
        className="w-full py-4 rounded-xl font-semibold text-sm tracking-wider uppercase transition-all relative overflow-hidden"
        style={{
          background: disabled || !valid ? "var(--surface-2)" : "linear-gradient(135deg, #6366F1 0%, #0EA5E9 50%, #6366F1 100%)",
          color: disabled || !valid ? "var(--text-muted)" : "#fff",
          border: disabled || !valid ? "1px solid var(--border)" : "none",
          cursor: disabled || loading || !valid ? "not-allowed" : "pointer",
          backgroundSize: "200% 100%",
          transition: "background-position 0.4s, opacity 0.2s",
        }}
        onMouseEnter={(e) => { if (!disabled && valid) e.target.style.backgroundPosition = "right center"; }}
        onMouseLeave={(e) => { if (!disabled && valid) e.target.style.backgroundPosition = "left center"; }}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: "rgba(255,255,255,0.3)", borderTopColor: "#fff" }} />
            Calculating…
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            Calculate SIP Returns
            <ArrowRight size={16} />
          </span>
        )}
      </button>

      {!valid && (amount || duration) && (
        <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
          {!amountNum || amountNum < 100 ? "Minimum investment is ₹100" : "Duration must be at least 1 month"}
        </p>
      )}
    </motion.div>
  );
}
