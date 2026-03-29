import { useEffect, useRef, useState } from "react";

export default function ProjectionChart({ chartData, scenarios, totalInvested }) {
  const canvasRef = useRef(null);
  const [hoveredData, setHoveredData] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !chartData || chartData.length === 0) return;

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const padding = { top: 40, right: 30, bottom: 40, left: 60 };
    
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    
    ctx.scale(dpr, dpr);
    
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const graphWidth = width - padding.left - padding.right;
    const graphHeight = height - padding.top - padding.bottom;

    const maxVal = Math.max(...chartData.map(d => d.Aggressive)) * 1.1;
    const minVal = 0;

    const getX = (index) => padding.left + (index / (chartData.length - 1 || 1)) * graphWidth;
    const getY = (val) => padding.top + graphHeight - ((val - minVal) / (maxVal - minVal || 1)) * graphHeight;

    const drawLine = (key, color, progress = 1) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      
      const drawLimit = Math.floor(chartData.length * progress);
      
      chartData.forEach((d, i) => {
        if (i > drawLimit) return;
        const x = getX(i);
        const y = getY(d[key]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    const drawGrid = () => {
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(99,102,241,0.08)";
      ctx.fillStyle = "rgba(148,163,184,0.6)";
      ctx.font = "10px 'DM Mono', monospace";
      ctx.textAlign = "right";

      const step = maxVal / 5;
      for (let i = 0; i <= 5; i++) {
        const val = i * step;
        const y = getY(val);
        
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();

        let label = `₹${(val / 100000).toFixed(1)}L`;
        if (val >= 10000000) label = `₹${(val / 10000000).toFixed(1)}Cr`;
        ctx.fillText(label, padding.left - 10, y + 4);
      }

      ctx.textAlign = "center";
      chartData.forEach((d, i) => {
        if (chartData.length > 10 && i % Math.ceil(chartData.length / 5) !== 0 && i !== chartData.length - 1) return;
        const x = getX(i);
        ctx.fillText(`Yr ${d.year}`, x, height - padding.bottom + 20);
      });
    };

    const drawAll = () => {
      drawGrid();
      
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      const staticInvestedY = getY(totalInvested);
      ctx.moveTo(padding.left, staticInvestedY);
      ctx.lineTo(padding.left + graphWidth, staticInvestedY);
      ctx.stroke();
      ctx.setLineDash([]);

      drawLine("Conservative", "#60a5fa", 1);
      drawLine("Moderate", "#6366F1", 1);
      drawLine("Aggressive", "#4ade80", 1);

      if (hoveredData) {
        const x = getX(hoveredData.index);
        
        ctx.beginPath();
        ctx.strokeStyle = "rgba(99,102,241,0.4)";
        ctx.lineWidth = 1;
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, height - padding.bottom);
        ctx.stroke();

        ["Conservative", "Moderate", "Aggressive"].forEach(key => {
          ctx.beginPath();
          ctx.fillStyle = key === "Conservative" ? "#60a5fa" : key === "Moderate" ? "#6366F1" : "#4ade80";
          ctx.arc(x, getY(hoveredData.data[key]), 4, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    };

    drawAll();
  }, [chartData, hoveredData, totalInvested]);

  const handleMouseMove = (e) => {
    if (!canvasRef.current || !chartData) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const paddingLeft = 60;
    const paddingRight = 30;
    const graphWidth = rect.width - paddingLeft - paddingRight;
    
    let index = Math.round(((x - paddingLeft) / graphWidth) * (chartData.length - 1));
    index = Math.max(0, Math.min(index, chartData.length - 1));
    
    setHoveredData({ index, data: chartData[index] });
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseLeave = () => setHoveredData(null);

  const formatCurrency = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
    return `₹${Math.round(val).toLocaleString("en-IN")}`;
  };

  return (
    <div className="relative w-full h-[350px]">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      
      <div className="absolute top-2 right-4 flex gap-4 text-xs font-medium">
        <div className="flex items-center gap-2"><div className="w-3 h-1 bg-[#4ade80]"></div> Aggressive {scenarios.Aggressive.rate}%</div>
        <div className="flex items-center gap-2"><div className="w-3 h-1 bg-[#6366F1]"></div> Moderate {scenarios.Moderate.rate}%</div>
        <div className="flex items-center gap-2"><div className="w-3 h-1 bg-[#60a5fa]"></div> Conservative {scenarios.Conservative.rate}%</div>
      </div>

      {hoveredData && (
        <div 
          className="fixed z-50 pointer-events-none p-3 rounded-xl backdrop-blur-md shadow-2xl transition-transform"
          style={{ 
            background: "rgba(15, 23, 42, 0.92)", 
            border: "1px solid rgba(99,102,241,0.25)",
            left: mousePos.x + 15,
            top: mousePos.y + 15,
            transform: "translate(-50%, -100%) translateY(-20px)"
          }}
        >
          <div className="text-xs font-bold text-center mb-2" style={{ color: "var(--text-muted)", textTransform: "uppercase" }}>
            Year {hoveredData.data.year}
          </div>
          <div className="space-y-1.5 font-mono text-sm">
            <div className="flex justify-between gap-6">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#4ade80]"></div>Aggressive:</span>
              <span className="font-bold">{formatCurrency(hoveredData.data.Aggressive)}</span>
            </div>
            <div className="flex justify-between gap-6">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#6366F1]"></div>Moderate:</span>
              <span className="font-bold text-[var(--gold)]">{formatCurrency(hoveredData.data.Moderate)}</span>
            </div>
            <div className="flex justify-between gap-6">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#60a5fa]"></div>Conservative:</span>
              <span className="font-bold">{formatCurrency(hoveredData.data.Conservative)}</span>
            </div>
             <div className="flex justify-between gap-6 pt-1 mt-1 border-t border-[rgba(255,255,255,0.1)]">
              <span className="flex items-center gap-2 text-white/50">Invested:</span>
              <span className="font-bold text-white/50">{formatCurrency(totalInvested * (hoveredData.data.year / chartData.length))}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
