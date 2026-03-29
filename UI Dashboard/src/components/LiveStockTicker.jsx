// @ts-nocheck
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, RefreshCw, Search, X, Plus, Activity } from "lucide-react";
import { getQuotes, getHistoricalData, searchTicker } from "../stockQuotesApi";
import { fmt } from "../utils";

const REFRESH_INTERVAL = 30000; // 30 seconds

const DEFAULT_TICKERS = [
  "^NSEI", "^BSESN", "RELIANCE.NS", "HDFCBANK.NS", "INFY.NS", "TCS.NS", "ICICIBANK.NS",
];

const RANGE_OPTIONS = [
  { label: "1W", days: 7 },
  { label: "1M", days: 30 },
  { label: "3M", days: 90 },
  { label: "6M", days: 180 },
  { label: "1Y", days: 365 },
];

// Inline SVG sparkline chart
function SparkLine({ data, color, height = 40, width = 120 }) {
  if (!data || data.length < 2) return <div style={{ width, height, background: "rgba(255,255,255,0.03)", borderRadius: 4 }} />;
  const vals = data.map(d => d.close).filter(Boolean);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={pts.split(" ").pop().split(",")[0]} cy={pts.split(" ").pop().split(",")[1]} r={2.5} fill={color} />
    </svg>
  );
}

// Full area chart for selected stock
function AreaChart({ data, color, ticker }) {
  if (!data || data.length < 2) return (
    <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: 13 }}>
      No chart data available
    </div>
  );
  const vals = data.map(d => d.close).filter(Boolean);
  const min = Math.min(...vals) * 0.998;
  const max = Math.max(...vals) * 1.002;
  const range = max - min || 1;
  const W = 600, H = 180;
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * W;
    const y = H - ((v - min) / range) * H;
    return `${x},${y}`;
  });
  const linePts = pts.join(" ");
  const areaPts = `0,${H} ${linePts} ${W},${H}`;
  const isUp = vals[vals.length - 1] >= vals[0];
  const lineColor = isUp ? "#22c55e" : "#ef4444";
  const fillColor = isUp ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)";

  // Y-axis labels
  const yLabels = [0, 0.25, 0.5, 0.75, 1].map(pct => ({
    y: H - pct * H,
    val: (min + pct * range).toFixed(0),
  }));

  // X-axis labels (show ~5 evenly spaced)
  const step = Math.floor(data.length / 5);
  const xLabels = data.filter((_, i) => i % step === 0 || i === data.length - 1).slice(0, 6);

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 180, overflow: "visible" }}>
        <defs>
          <linearGradient id={`grad-${ticker}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {yLabels.map((l, i) => (
          <line key={i} x1={0} y1={l.y} x2={W} y2={l.y} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
        ))}
        {/* Area fill */}
        <polygon points={areaPts} fill={`url(#grad-${ticker})`} />
        {/* Line */}
        <polyline points={linePts} fill="none" stroke={lineColor} strokeWidth={2} strokeLinejoin="round" />
        {/* Last point dot */}
        {pts.length > 0 && (() => {
          const last = pts[pts.length - 1].split(",");
          return <circle cx={last[0]} cy={last[1]} r={4} fill={lineColor} stroke="rgba(0,0,0,0.5)" strokeWidth={1.5} />;
        })()}
      </svg>
      {/* Y labels */}
      <div style={{ position: "absolute", left: 0, top: 0, height: 180, display: "flex", flexDirection: "column", justifyContent: "space-between", pointerEvents: "none" }}>
        {[...yLabels].reverse().map((l, i) => (
          <span key={i} style={{ fontSize: 9, color: "var(--text-muted)", lineHeight: 1 }}>₹{Number(l.val).toLocaleString("en-IN")}</span>
        ))}
      </div>
      {/* X labels */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        {xLabels.map((d, i) => (
          <span key={i} style={{ fontSize: 9, color: "var(--text-muted)" }}>{d.date}</span>
        ))}
      </div>
    </div>
  );
}

// Single ticker card in the ticker strip
function TickerCard({ ticker, quote, chartData, isSelected, onClick, onRemove, isIndex }) {
  const up = (quote?.changePct || 0) >= 0;
  const color = up ? "#22c55e" : "#ef4444";
  return (
    <motion.div
      layout
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      style={{
        minWidth: 160, padding: "12px 14px", borderRadius: 14, cursor: "pointer",
        background: isSelected ? `${color}10` : "rgba(255,255,255,0.04)",
        border: `1px solid ${isSelected ? color + "40" : "rgba(255,255,255,0.08)"}`,
        position: "relative", flexShrink: 0,
      }}
    >
      {!isIndex && (
        <button onClick={e => { e.stopPropagation(); onRemove(); }}
          style={{ position: "absolute", top: 6, right: 6, background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 2, opacity: 0.5 }}>
          <X size={10} />
        </button>
      )}
      <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", marginBottom: 2 }}>
        {quote?.name || ticker}
      </p>
      <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>
        {quote?.price ? `₹${quote.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}` : "—"}
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
        {up ? <TrendingUp size={11} color={color} /> : <TrendingDown size={11} color={color} />}
        <span style={{ fontSize: 11, color, fontWeight: 600 }}>
          {up ? "+" : ""}{(quote?.changePct || 0).toFixed(2)}%
        </span>
      </div>
      <div style={{ marginTop: 8 }}>
        <SparkLine data={chartData || []} color={color} height={32} width={130} />
      </div>
    </motion.div>
  );
}

export default function LiveStockTicker() {
  const [tickers, setTickers] = useState(DEFAULT_TICKERS);
  const [quotes, setQuotes] = useState({});
  const [charts, setCharts] = useState({});
  const [selected, setSelected] = useState("^NSEI");
  const [range, setRange] = useState(RANGE_OPTIONS[1]); // 1M default
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const timerRef = useRef(null);
  const searchTimer = useRef(null);

  // Fetch all quotes
  const fetchQuotes = useCallback(async () => {
    try {
      const data = await getQuotes(tickers);
      setQuotes(data);
      setLastUpdated(new Date());
    } catch { /* silent */ }
    setLoading(false);
  }, [tickers]);

  // Fetch chart for selected ticker + range
  const fetchChart = useCallback(async () => {
    if (!selected) return;
    setChartLoading(true);
    const data = await getHistoricalData(selected, range.days);
    setCharts(prev => ({ ...prev, [`${selected}_${range.days}`]: data }));
    setChartLoading(false);
  }, [selected, range]);

  // Initial load + auto-refresh
  useEffect(() => {
    fetchQuotes();
    timerRef.current = setInterval(fetchQuotes, REFRESH_INTERVAL);
    return () => clearInterval(timerRef.current);
  }, [fetchQuotes]);

  // Fetch sparklines for all tickers (7d)
  useEffect(() => {
    tickers.forEach(async t => {
      if (!charts[`${t}_7`]) {
        const data = await getHistoricalData(t, 7);
        setCharts(prev => ({ ...prev, [`${t}_7`]: data }));
      }
    });
  }, [tickers]);

  // Fetch chart when selection/range changes
  useEffect(() => { fetchChart(); }, [fetchChart]);

  // Search debounce
  useEffect(() => {
    if (!search.trim()) { setSearchResults([]); return; }
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      const results = await searchTicker(search);
      setSearchResults(results.slice(0, 6));
      setSearching(false);
    }, 400);
  }, [search]);

  const addTicker = (symbol) => {
    if (!tickers.includes(symbol)) {
      setTickers(prev => [...prev, symbol]);
    }
    setSelected(symbol);
    setSearch("");
    setSearchResults([]);
  };

  const removeTicker = (t) => {
    setTickers(prev => prev.filter(x => x !== t));
    if (selected === t) setSelected(tickers[0]);
  };

  const selectedQuote = quotes[selected];
  const selectedChart = charts[`${selected}_${range.days}`] || [];
  const isUp = (selectedQuote?.changePct || 0) >= 0;
  const accentColor = isUp ? "#22c55e" : "#ef4444";

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Activity size={18} color="#22c55e" />
          </div>
          <div>
            <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 15 }}>Live Market</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
              {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString("en-IN")}` : "Loading…"}
              {" · "}Auto-refreshes every 30s
            </p>
          </div>
        </div>
        <button onClick={fetchQuotes} style={{ background: "none", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 12px", color: "var(--text-muted)", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
          <RefreshCw size={12} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} /> Refresh
        </button>
      </div>

      {/* Search bar */}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "10px 14px" }}>
          <Search size={15} color="var(--text-muted)" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search & add stocks (e.g. Reliance, HDFC, Infosys)…"
            style={{ flex: 1, background: "none", border: "none", outline: "none", fontSize: 13, color: "var(--text-primary)" }} />
          {searching && <RefreshCw size={13} color="var(--text-muted)" style={{ animation: "spin 1s linear infinite" }} />}
        </div>
        {searchResults.length > 0 && (
          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50, background: "rgba(10,10,10,0.97)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, marginTop: 4, overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
            {searchResults.map((r, i) => (
              <div key={i} onClick={() => addTicker(r.symbol)}
                style={{ padding: "10px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: i < searchResults.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{r.symbol}</p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)" }}>{r.name} · {r.exchange}</p>
                </div>
                <Plus size={14} color="var(--text-muted)" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ticker strip */}
      <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
        {loading
          ? Array(5).fill(0).map((_, i) => (
              <div key={i} style={{ minWidth: 160, height: 100, borderRadius: 14, background: "rgba(255,255,255,0.04)", animation: "pulse 1.5s ease-in-out infinite" }} />
            ))
          : tickers.map(t => (
              <TickerCard key={t}
                ticker={t}
                quote={quotes[t]}
                chartData={charts[`${t}_7`]}
                isSelected={selected === t}
                isIndex={t.startsWith("^")}
                onClick={() => setSelected(t)}
                onRemove={() => removeTicker(t)}
              />
            ))
        }
      </div>

      {/* Detail chart for selected */}
      {selected && (
        <div className="card" style={{ borderColor: `${accentColor}20` }}>
          {/* Stock header */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>{selectedQuote?.name || selected}</p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span style={{ fontFamily: "'Poppins',sans-serif", fontSize: 28, fontWeight: 800, color: "var(--text-primary)" }}>
                  {selectedQuote?.price ? `₹${selectedQuote.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}` : "—"}
                </span>
                <span style={{ fontSize: 14, fontWeight: 600, color: accentColor }}>
                  {isUp ? "+" : ""}{(selectedQuote?.change || 0).toFixed(2)} ({isUp ? "+" : ""}{(selectedQuote?.changePct || 0).toFixed(2)}%)
                </span>
              </div>
            </div>
            {/* Range selector */}
            <div style={{ display: "flex", gap: 4, background: "rgba(0,0,0,0.3)", borderRadius: 10, padding: 3 }}>
              {RANGE_OPTIONS.map(r => (
                <button key={r.label} onClick={() => setRange(r)}
                  style={{
                    padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                    background: range.label === r.label ? accentColor : "transparent",
                    color: range.label === r.label ? "#fff" : "var(--text-muted)",
                    transition: "all 0.2s",
                  }}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chart */}
          {chartLoading
            ? <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "var(--text-muted)", fontSize: 13 }}>
                <RefreshCw size={16} style={{ animation: "spin 1s linear infinite" }} /> Loading chart…
              </div>
            : <AreaChart data={selectedChart} color={accentColor} ticker={selected} />
          }

          {/* Key stats */}
          {selectedQuote && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              {[
                ["52W High", selectedQuote.week52High ? `₹${selectedQuote.week52High.toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "—"],
                ["52W Low", selectedQuote.week52Low ? `₹${selectedQuote.week52Low.toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "—"],
                ["P/E Ratio", selectedQuote.pe ? selectedQuote.pe.toFixed(1) : "—"],
                ["Market Cap", selectedQuote.marketCap ? fmt(selectedQuote.marketCap) : "—"],
                ["Volume", selectedQuote.volume ? (selectedQuote.volume / 100000).toFixed(2) + "L" : "—"],
                ["Day High", selectedQuote.dayHigh ? `₹${selectedQuote.dayHigh.toFixed(0)}` : "—"],
                ["Day Low", selectedQuote.dayLow ? `₹${selectedQuote.dayLow.toFixed(0)}` : "—"],
                ["Currency", selectedQuote.currency || "INR"],
              ].map(([k, v]) => (
                <div key={k} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "8px 12px" }}>
                  <p style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 3 }}>{k}</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{v}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
