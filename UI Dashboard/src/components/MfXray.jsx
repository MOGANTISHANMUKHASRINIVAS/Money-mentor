// @ts-nocheck
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Microscope, Upload, RefreshCw, AlertTriangle, TrendingUp,
  Wallet, CheckCircle, Target, Lightbulb, ArrowLeft, FileText,
  BarChart3, DollarSign, Bot, TrendingDown,
} from "lucide-react";
import { ProgressBar, SectionHeader, DonutChart } from "./shared";
import { fmt } from "../utils";
import { parsePortfolioCSV, enrichHoldings, calcXIRR } from "../stockQuotesApi";

const SAMPLE_STOCKS_CSV = `Symbol,Quantity,AvgCost
RELIANCE.NS,50,2400
HDFCBANK.NS,30,1600
INFY.NS,40,1500
TCS.NS,20,3500
WIPRO.NS,60,450
ICICIBANK.NS,45,900`;

const SAMPLE_MF_CSV = `FundName,Units,NAV,InvestedAmount
Mirae Asset Large Cap Fund,250.45,98.23,20000
Axis Bluechip Fund,180.30,52.10,8000
HDFC Mid-Cap Opportunities,320.00,145.60,40000
Parag Parikh Flexi Cap,95.20,68.40,6000`;

function UploadZone({ onFile, onSample, type }) {
  const [dragging, setDragging] = useState(false);
  const ref = useRef();
  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => onFile(e.target.result, file.name);
    reader.readAsText(file);
  };
  return (
    <motion.div
      className="card"
      style={{
        border: `2px dashed ${dragging ? "#3b82f6" : "rgba(59,130,246,0.25)"}`,
        background: dragging ? "rgba(59,130,246,0.06)" : "rgba(59,130,246,0.02)",
        padding: "48px 32px", textAlign: "center", cursor: "pointer", transition: "all 0.3s",
      }}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
      onClick={() => ref.current?.click()}
    >
      <input ref={ref} type="file" accept=".csv" style={{ display: "none" }}
        onChange={e => handleFile(e.target.files[0])} />
      <Upload size={44} color="#3b82f6" style={{ marginBottom: 14 }} />
      <p style={{ fontSize: 17, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 8 }}>
        Upload your {type === "mf" ? "MF (CAMS/KFintech)" : "Stock"} Portfolio CSV
      </p>
      <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>
        Drop a <b>.csv</b> file here or click to browse
      </p>
      <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 20 }}>
        {type === "mf"
          ? "Columns: FundName, Units, NAV, InvestedAmount"
          : "Columns: Symbol, Quantity, AvgCost"}
      </p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="btn-primary" style={{ width: "auto", padding: "9px 22px", fontSize: 13 }}
          onClick={e => { e.stopPropagation(); ref.current?.click(); }}>
          <Upload size={14} style={{ marginRight: 6 }} /> Choose CSV
        </button>
        <button className="btn-ghost" style={{ padding: "9px 22px", fontSize: 13 }}
          onClick={e => { e.stopPropagation(); onSample(); }}>
          <FileText size={14} style={{ marginRight: 6 }} /> Use Sample Data
        </button>
      </div>
    </motion.div>
  );
}

function LiveBadge({ q }) {
  if (!q) return <span style={{ fontSize: 10, color: "var(--text-muted)" }}>—</span>;
  const up = q.changePct >= 0;
  return (
    <span style={{ fontSize: 11, color: up ? "#22c55e" : "#ef4444", fontWeight: 600 }}>
      {up ? "▲" : "▼"} {Math.abs(q.changePct || 0).toFixed(2)}%
    </span>
  );
}

function StatCard({ label, value, color, icon: Icon }) {
  return (
    <motion.div className="card" style={{ padding: 14, borderColor: `${color}20` }}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <Icon size={20} color={color} strokeWidth={1.6} />
      <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>{label}</p>
      <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 20, fontWeight: 700, color, marginTop: 3 }}>{value}</p>
    </motion.div>
  );
}

export default function MfXray({ userProfile = {} }) {
  const hasMF = Number(userProfile?.existingMF || 0) > 0;
  const hasStocks = false; // extend later via profile field

  const [portfolioType, setPortfolioType] = useState(null); // "mf" | "stocks" | null
  const [stage, setStage] = useState("choose"); // choose | upload | loading | results | error
  const [holdings, setHoldings] = useState([]);
  const [error, setError] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(null);

  const reset = () => { setStage("choose"); setHoldings([]); setError(""); setSelectedIdx(null); setPortfolioType(null); };

  const processCSV = async (text, filename) => {
    setStage("loading");
    setError("");
    try {
      const parsed = parsePortfolioCSV(text);
      const enriched = await enrichHoldings(parsed);
      setHoldings(enriched);
      setPortfolioType(parsed.type);
      setStage("results");
    } catch (err) {
      setError(err.message || "Could not parse CSV. Check the format and try again.");
      setStage("error");
    }
  };

  const useSample = (type) => {
    const csv = type === "mf" ? SAMPLE_MF_CSV : SAMPLE_STOCKS_CSV;
    processCSV(csv, "sample.csv");
  };

  // ── Derived metrics ──────────────────────────────────────────────────────
  const totalInvested = holdings.reduce((s, h) => s + (h.invested || 0), 0);
  const totalValue = holdings.reduce((s, h) => s + (h.currentValue || 0), 0);
  const totalPnl = totalValue - totalInvested;
  const pnlPct = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;

  // Approx XIRR using today as end date and 1yr ago as start
  const today = new Date();
  const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
  const xirr = holdings.length
    ? calcXIRR([
        { amount: -totalInvested, date: oneYearAgo },
        { amount: totalValue, date: today },
      ])
    : 0;

  // Overlap detection for stocks
  const symbolCounts = {};
  if (portfolioType === "stocks") {
    holdings.forEach(h => {
      const base = h.symbol.replace(".NS", "").replace(".BO", "");
      symbolCounts[base] = (symbolCounts[base] || 0) + 1;
    });
  }

  // Sector breakdown (from live data quoteType / exchange)
  const sectorMap = {};
  holdings.forEach(h => {
    const sector = h.liveData?.quoteType || (portfolioType === "mf" ? "Equity" : "Stock");
    sectorMap[sector] = (sectorMap[sector] || 0) + (h.currentValue || 0);
  });
  const sectorColors = ["#3b82f6","#22c55e","#facc15","#a855f7","#ef4444","#f97316"];
  const sectors = Object.entries(sectorMap).map(([label, val], i) => ({
    label, pct: totalValue > 0 ? Math.round((val / totalValue) * 100) : 0,
    color: sectorColors[i % sectorColors.length],
  }));

  return (
    <motion.div className="slide-up" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <SectionHeader icon={Microscope} title="Portfolio X-Ray" subtitle="Upload your CSV for real-time analysis powered by live market data" color="#3b82f6" />

      {/* ── Choose type ── */}
      {stage === "choose" && (
        <div>
          <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 20 }}>
            What would you like to analyse?
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            {[
              { id: "mf", label: "Mutual Fund Portfolio", desc: "CAMS / KFintech statement · NAV, XIRR, overlap", color: "#3b82f6", icon: BarChart3 },
              { id: "stocks", label: "Stock Portfolio", desc: "NSE/BSE holdings · Live price, P&L, 52-week range", color: "#22c55e", icon: TrendingUp },
            ].map(opt => {
              const Icon = opt.icon;
              return (
                <motion.div key={opt.id} className="card" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  style={{ cursor: "pointer", borderColor: `${opt.color}25`, padding: 24 }}
                  onClick={() => { setPortfolioType(opt.id); setStage("upload"); }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${opt.color}15`, border: `1px solid ${opt.color}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                    <Icon size={22} color={opt.color} />
                  </div>
                  <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{opt.label}</p>
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{opt.desc}</p>
                </motion.div>
              );
            })}
          </div>
          <div style={{ background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 12, padding: "12px 16px", fontSize: 12, color: "var(--text-muted)", display: "flex", gap: 8, alignItems: "flex-start" }}>
            <Lightbulb size={14} color="#3b82f6" style={{ flexShrink: 0, marginTop: 1 }} />
            Live quotes are fetched from Yahoo Finance — the same source as the StockQuotes MCP server. Indian stocks use the <b>.NS</b> (NSE) suffix automatically.
          </div>
        </div>
      )}

      {/* ── Upload ── */}
      {stage === "upload" && (
        <div>
          <button onClick={reset} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
            <ArrowLeft size={14} /> Back
          </button>
          <UploadZone type={portfolioType} onFile={processCSV} onSample={() => useSample(portfolioType)} />
          <div style={{ marginTop: 16, background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "12px 16px" }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8 }}>
              Expected CSV format ({portfolioType === "mf" ? "Mutual Funds" : "Stocks"}):
            </p>
            <pre style={{ fontSize: 11, color: "#86efac", fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
              {portfolioType === "mf"
                ? "FundName, Units, NAV, InvestedAmount\nMirae Asset Large Cap, 250.45, 98.23, 20000"
                : "Symbol, Quantity, AvgCost\nRELIANCE.NS, 50, 2400"}
            </pre>
          </div>
        </div>
      )}

      {/* ── Loading ── */}
      {stage === "loading" && (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <RefreshCw size={40} color="#3b82f6" style={{ marginBottom: 16, animation: "spin 1s linear infinite" }} />
          <p style={{ fontSize: 16, color: "#3b82f6", fontWeight: 600 }}>Fetching live market data…</p>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 6 }}>Calling Yahoo Finance for real-time quotes</p>
        </div>
      )}

      {/* ── Error ── */}
      {stage === "error" && (
        <div className="card" style={{ textAlign: "center", padding: 40, borderColor: "rgba(239,68,68,0.3)" }}>
          <AlertTriangle size={36} color="#ef4444" style={{ marginBottom: 12 }} />
          <p style={{ fontSize: 15, fontWeight: 600, color: "#f87171", marginBottom: 8 }}>Parse Error</p>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>{error}</p>
          <button className="btn-primary" style={{ width: "auto", padding: "10px 24px" }} onClick={() => setStage("upload")}>Try Again</button>
        </div>
      )}

      {/* ── Results ── */}
      {stage === "results" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Summary stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            <StatCard label="Total Invested" value={fmt(totalInvested)} color="var(--text-primary)" icon={Wallet} />
            <StatCard label="Current Value" value={fmt(totalValue)} color="#22c55e" icon={TrendingUp} />
            <StatCard label={`Total ${totalPnl >= 0 ? "Gain" : "Loss"}`} value={`${totalPnl >= 0 ? "+" : ""}${fmt(totalPnl)}`} color={totalPnl >= 0 ? "#22c55e" : "#ef4444"} icon={totalPnl >= 0 ? CheckCircle : TrendingDown} />
            <StatCard label="Est. XIRR" value={`${xirr.toFixed(1)}%`} color="#3b82f6" icon={Target} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16 }}>

            {/* Holdings table */}
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h3 style={{ fontWeight: 600, fontSize: 14 }}>Holdings — Live Data</h3>
                <span className="tag-green" style={{ fontSize: 10 }}>Yahoo Finance</span>
              </div>
              {holdings.map((h, i) => {
                const isSelected = selectedIdx === i;
                const q = h.liveData;
                return (
                  <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: i < holdings.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none", cursor: "pointer" }}
                    onClick={() => setSelectedIdx(isSelected ? null : i)}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>
                          {h.name || h.symbol}
                        </p>
                        <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
                          {portfolioType === "stocks"
                            ? `${h.quantity} shares · avg ₹${h.avgCost}`
                            : `${h.units?.toFixed(2)} units · NAV ₹${h.liveNav?.toFixed(2) || h.nav}`}
                        </p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <p style={{ fontWeight: 700, fontSize: 14 }}>{fmt(h.currentValue)}</p>
                        <span className={h.pnl >= 0 ? "tag-green" : "tag-red"} style={{ fontSize: 10 }}>
                          {h.pnl >= 0 ? "+" : ""}{h.pnlPct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 12, fontSize: 11, alignItems: "center" }}>
                      <span style={{ color: "var(--text-muted)" }}>P&L: <b style={{ color: h.pnl >= 0 ? "#22c55e" : "#ef4444" }}>{h.pnl >= 0 ? "+" : ""}{fmt(h.pnl)}</b></span>
                      {q && <><span style={{ color: "var(--text-muted)" }}>Live: <b style={{ color: "var(--text-primary)" }}>₹{q.price?.toFixed(2)}</b></span><LiveBadge q={q} /></>}
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <ProgressBar value={totalValue > 0 ? (h.currentValue / totalValue) * 100 : 0} color={["#3b82f6","#22c55e","#f97316","#a855f7","#facc15","#ef4444"][i % 6]} />
                    </div>

                    {/* Expanded live detail */}
                    <AnimatePresence>
                      {isSelected && q && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                          style={{ marginTop: 10, padding: 12, background: "rgba(59,130,246,0.06)", borderRadius: 10, overflow: "hidden" }}>
                          <p style={{ fontSize: 11, color: "#3b82f6", fontWeight: 600, marginBottom: 8 }}>Live Market Data</p>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                            {[
                              ["52W High", q.week52High ? `₹${q.week52High.toFixed(0)}` : "—"],
                              ["52W Low", q.week52Low ? `₹${q.week52Low.toFixed(0)}` : "—"],
                              ["P/E Ratio", q.pe ? q.pe.toFixed(1) : "—"],
                              ["Market Cap", q.marketCap ? fmt(q.marketCap) : "—"],
                              ["Volume", q.volume ? (q.volume / 1000).toFixed(0) + "K" : "—"],
                              ["Currency", q.currency || "INR"],
                            ].map(([k, v]) => (
                              <div key={k} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "6px 10px" }}>
                                <p style={{ fontSize: 10, color: "var(--text-muted)" }}>{k}</p>
                                <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>{v}</p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Right panel */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Sector breakdown */}
              {sectors.length > 0 && (
                <div className="card">
                  <h3 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>Allocation Breakdown</h3>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <DonutChart segments={sectors} size={90} />
                    <div style={{ flex: 1 }}>
                      {sectors.map((s, i) => (
                        <div key={i} style={{ marginBottom: 6 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.label}</span>
                            <span style={{ fontSize: 11, fontWeight: 600, color: s.color }}>{s.pct}%</span>
                          </div>
                          <ProgressBar value={s.pct} color={s.color} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* P&L summary */}
              <div className="card" style={{ borderColor: totalPnl >= 0 ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)" }}>
                <h3 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <DollarSign size={16} color={totalPnl >= 0 ? "#22c55e" : "#ef4444"} /> P&L Summary
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { label: "Invested", value: fmt(totalInvested), color: "var(--text-secondary)" },
                    { label: "Current Value", value: fmt(totalValue), color: "#22c55e" },
                    { label: "Unrealised P&L", value: `${totalPnl >= 0 ? "+" : ""}${fmt(totalPnl)} (${pnlPct.toFixed(1)}%)`, color: totalPnl >= 0 ? "#22c55e" : "#ef4444" },
                    { label: "Est. XIRR", value: `${xirr.toFixed(1)}% p.a.`, color: "#3b82f6" },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Recommendations */}
              <div className="card" style={{ borderColor: "rgba(99,102,241,0.2)" }}>
                <h3 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <Bot size={16} color="#6366f1" /> AI Insights
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {holdings.length > 0 && (() => {
                    const best = [...holdings].sort((a, b) => b.pnlPct - a.pnlPct)[0];
                    const worst = [...holdings].sort((a, b) => a.pnlPct - b.pnlPct)[0];
                    const insights = [
                      { color: "#22c55e", text: `Best performer: ${best?.name || best?.symbol} at +${best?.pnlPct?.toFixed(1)}%` },
                      { color: "#ef4444", text: `Review: ${worst?.name || worst?.symbol} at ${worst?.pnlPct?.toFixed(1)}%` },
                      { color: "#3b82f6", text: `Portfolio XIRR of ${xirr.toFixed(1)}% vs Nifty 50 avg ~12%` },
                      { color: "#facc15", text: holdings.length > 5 ? "Consider consolidating — too many holdings reduce focus" : "Good number of holdings for diversification" },
                    ];
                    return insights.map((ins, i) => (
                      <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "6px 8px", background: `${ins.color}08`, borderRadius: 8 }}>
                        <Lightbulb size={13} color={ins.color} style={{ flexShrink: 0, marginTop: 1 }} />
                        <span style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>{ins.text}</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>

          <button onClick={reset} style={{ background: "none", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "8px 18px", color: "var(--text-muted)", cursor: "pointer", fontSize: 12, width: "fit-content", display: "flex", alignItems: "center", gap: 6 }}>
            <ArrowLeft size={14} /> Analyse a different portfolio
          </button>
        </div>
      )}
    </motion.div>
  );
}
