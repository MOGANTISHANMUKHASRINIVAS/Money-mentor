// @ts-nocheck
// Shared reusable UI components — Glassmorphism + Lucide Icons
import { motion } from "framer-motion";

export const ScoreRing = ({ score, size = 130 }) => {
  const color = score >= 70 ? "#22c55e" : score >= 45 ? "#facc15" : "#ef4444";
  const glow = score >= 70 ? "rgba(34,197,94,0.4)" : score >= 45 ? "rgba(250,204,21,0.4)" : "rgba(239,68,68,0.4)";
  const r = size * 0.38;
  const cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ filter: `drop-shadow(0 0 10px ${glow})` }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="9" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={circ / 4}
        style={{ transition: "stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)", transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px` }} />
    </svg>
  );
};

export const RadarChart = ({ dimensions, size = 200 }) => {
  const cx = size / 2, cy = size / 2;
  const maxR = size * 0.30;
  const n = dimensions.length;
  const angles = dimensions.map((_, i) => ((i / n) * 2 * Math.PI) - Math.PI / 2);
  const pt = (score, angle) => ({ x: cx + (score / 100) * maxR * Math.cos(angle), y: cy + (score / 100) * maxR * Math.sin(angle) });
  const outerPt = angle => ({ x: cx + maxR * Math.cos(angle), y: cy + maxR * Math.sin(angle) });
  const polygon = dimensions.map((d, i) => { const p = pt(d.score, angles[i]); return `${p.x},${p.y}`; }).join(" ");
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
      {[25, 50, 75, 100].map(p => {
        const pts = angles.map(a => `${cx + (p / 100) * maxR * Math.cos(a)},${cy + (p / 100) * maxR * Math.sin(a)}`).join(" ");
        return <polygon key={p} points={pts} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />;
      })}
      {angles.map((a, i) => { const p = outerPt(a); return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />; })}
      <polygon points={polygon} fill="rgba(220,38,38,0.12)" stroke="#dc2626" strokeWidth="1.5" style={{ transition: "all 0.8s ease" }} />
      {dimensions.map((d, i) => { const p = pt(d.score, angles[i]); return <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#dc2626" />; })}
      {dimensions.map((d, i) => {
        const lp = { x: cx + (maxR + 20) * Math.cos(angles[i]), y: cy + (maxR + 20) * Math.sin(angles[i]) };
        const c = d.score >= 70 ? "#22c55e" : d.score >= 45 ? "#facc15" : "#ef4444";
        return <text key={i} x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fill={c} fontSize="8.5" fontFamily="Inter, sans-serif" fontWeight="600">{d.label}</text>;
      })}
    </svg>
  );
};

export const BarChart = ({ data, colors }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 96, marginTop: 8 }}>
      {data.map((d, i) => (
        <motion.div key={i} initial={{ height: 0 }} animate={{ height: "auto" }} transition={{ duration: 0.6, delay: i * 0.1 }} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, gap: 4 }}>
          <span style={{ fontSize: 10, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{d.label2 || ""}</span>
          <div title={d.label} style={{ width: "100%", maxWidth: 40, borderRadius: "6px 6px 0 0", transition: "height 0.7s ease", background: colors[i % colors.length], height: `${(d.value / max) * 80}px` }} />
          <span style={{ fontSize: 10, color: "var(--text-muted)", textAlign: "center", lineHeight: 1.2, whiteSpace: "nowrap" }}>{d.label}</span>
        </motion.div>
      ))}
    </div>
  );
};

export const DonutChart = ({ segments, size = 120 }) => {
  const r = 45, cx = 60, cy = 60;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="20" />
      {segments.map((seg, i) => {
        const dash = (seg.pct / 100) * circumference;
        const el = <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color} strokeWidth="20"
          strokeDasharray={`${dash} ${circumference - dash}`} strokeDashoffset={-offset}
          transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray 1s ease" }} />;
        offset += dash;
        return el;
      })}
    </svg>
  );
};

export const LineSparkline = ({ data, color = "#22c55e", height = 48, width = 160 }) => {
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / (max - min || 1)) * height;
    return `${x},${y}`;
  }).join(" ");
  const gid = `g${color.replace(/[^a-z0-9]/gi, "").slice(0, 6)}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${pts} ${width},${height}`} fill={`url(#${gid})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
};

export const ProgressBar = ({ value, max = 100, color = "#6366F1" }) => (
  <div style={{ height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 4, overflow: "hidden" }}>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${Math.min(100, (value / max) * 100)}%` }}
      transition={{ duration: 1, ease: "easeOut" }}
      style={{
        height: "100%", borderRadius: 4,
        background: `linear-gradient(90deg, ${color}88, ${color})`,
        boxShadow: `0 0 8px ${color}40`,
      }}
    />
  </div>
);

export const InsightIcon = ({ icon: IconComponent, color }) => (
  <div style={{
    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
    background: `linear-gradient(135deg, ${color}18, ${color}08)`,
    border: `1px solid ${color}25`,
    display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: `0 0 16px ${color}10`,
  }}>
    {IconComponent && <IconComponent size={20} color={color} strokeWidth={1.8} />}
  </div>
);

export const SectionHeader = ({ icon: IconComponent, title, subtitle, color = "#6366F1" }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    style={{ marginBottom: 24 }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        background: `linear-gradient(135deg, ${color}25, ${color}10)`,
        border: `1px solid ${color}25`,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: `0 4px 16px ${color}15`,
      }}>
        {IconComponent && <IconComponent size={20} color={color} strokeWidth={1.8} />}
      </div>
      <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 22, fontWeight: 700, margin: 0 }}>{title}</h1>
    </div>
    {subtitle && <p style={{ color: "var(--text-muted)", fontSize: 13, marginLeft: 52 }}>{subtitle}</p>}
  </motion.div>
);

export const Card = ({ children, style = {}, className = "" }) => (
  <div className={`card ${className}`} style={style}>{children}</div>
);

export const StatItem = ({ label, value, color = "#fff", sub }) => (
  <div>
    <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 3 }}>{label}</p>
    <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color }}>{value}</p>
    {sub && <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{sub}</p>}
  </div>
);
