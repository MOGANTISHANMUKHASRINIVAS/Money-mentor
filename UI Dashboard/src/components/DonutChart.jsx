export default function DonutChart({ invested, returns, size = 200 }) {
  const total = invested + returns;
  
  const safeTotal = total > 0 ? total : 1;
  const safeInvested = total > 0 ? invested : 1;
  
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  
  const investedFraction = safeInvested / safeTotal;
  const returnsFraction = returns / safeTotal;
  
  const investedDash = investedFraction * circumference;
  const returnsDash = returnsFraction * circumference;
  
  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90 origin-center"
        >
          {/* Base Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(99,102,241,0.06)"
            strokeWidth={strokeWidth}
          />
          
          {/* Invested Segment */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(99,102,241,0.35)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${investedDash} ${circumference}`}
            strokeDashoffset="0"
            className="transition-all duration-1000 ease-out"
          />

          {/* Returns Segment */}
          {returns > 0 && (
            <circle
               cx={size / 2}
               cy={size / 2}
               r={radius}
               fill="none"
               stroke={returns > 0 ? "#4ade80" : "#f87171"}
               strokeWidth={strokeWidth}
               strokeDasharray={`${returnsDash} ${circumference}`}
               strokeDashoffset={-investedDash}
               className="transition-all duration-1000 ease-out"
            />
          )}
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Total Value</span>
          <span className="font-bold text-xl" style={{ fontFamily: "'DM Mono', monospace", color: "var(--text-primary)" }}>
            {total >= 10000000 
              ? `₹${(total / 10000000).toFixed(2)}Cr` 
              : total >= 100000 
                ? `₹${(total / 100000).toFixed(2)}L` 
                : `₹${Math.round(total).toLocaleString("en-IN")}`}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-between items-center w-full max-w-[240px] mt-6">
        <div className="flex items-center gap-2">
          <div className="w-6 h-3 rounded-full" style={{ background: "rgba(99,102,241,0.35)" }}></div>
          <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>Invested</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-3 rounded-full" style={{ background: returns >= 0 ? "#4ade80" : "#f87171" }}></div>
          <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>Est. returns</span>
        </div>
      </div>
    </div>
  );
}
