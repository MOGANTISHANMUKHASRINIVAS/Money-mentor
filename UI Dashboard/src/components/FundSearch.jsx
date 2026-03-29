import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { searchFunds } from "../sip-utils/api";

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function FundSearch({ onSelect, selectedFund, pendingQuery }) {
  const [query, setQuery] = useState("");
  
  useEffect(() => {
    if (pendingQuery) {
       setQuery(pendingQuery);
       if (selectedFund) onSelect(null);
    }
  }, [pendingQuery]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 400);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    searchFunds(debouncedQuery)
      .then((data) => {
        if (!cancelled) {
          setResults(data);
          setOpen(data.length > 0);
          if (data.length === 0) setError("No funds found. Try a different name.");
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = useCallback((fund) => {
    setQuery(fund.schemeName);
    setOpen(false);
    onSelect(fund);
  }, [onSelect]);

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setOpen(false);
    onSelect(null);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <label className="block text-xs font-medium tracking-widest uppercase mb-2" style={{ color: "var(--text-muted)" }}>
        Search Mutual Fund
      </label>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "var(--text-muted)" }} />

        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); if (selectedFund) onSelect(null); }}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="e.g. Mirae Asset, SBI Bluechip, HDFC Flexi..."
          className="w-full pl-11 pr-10 py-3.5 rounded-xl text-sm outline-none transition-all"
          style={{
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            fontFamily: "'Inter', sans-serif",
          }}
          onMouseEnter={(e) => { e.target.style.borderColor = "var(--border-hover)"; }}
          onMouseLeave={(e) => { if (document.activeElement !== e.target) e.target.style.borderColor = "var(--border)"; }}
          onFocusCapture={(e) => { e.target.style.borderColor = "var(--gold)"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.12)"; }}
          onBlurCapture={(e) => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
        />

        {loading ? (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--gold)" }} />
          </div>
        ) : query ? (
          <button onClick={handleClear} className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full transition-colors" style={{ color: "var(--text-muted)" }}>
            <X size={14} />
          </button>
        ) : null}
      </div>

      {!loading && error && query.length >= 2 && (
        <p className="mt-2 text-xs" style={{ color: "var(--red, #f87171)" }}>{error}</p>
      )}

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-2 rounded-xl overflow-hidden" 
            style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}
          >
            <div className="max-h-72 overflow-y-auto">
              {results.map((fund, i) => (
                <button
                  key={fund.schemeCode}
                  onClick={() => handleSelect(fund)}
                  className="w-full text-left px-4 py-3 transition-colors flex items-start gap-3 group"
                  style={{ borderBottom: i < results.length - 1 ? "1px solid rgba(99,102,241,0.06)" : "none" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.05)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  <span className="mt-0.5 flex-shrink-0 w-1.5 h-1.5 rounded-full mt-2" style={{ background: "var(--gold)", opacity: 0.5 }} />
                  <div>
                    <p className="text-sm leading-snug" style={{ color: "var(--text-primary)", fontFamily: "'Inter', sans-serif" }}>
                      {fund.schemeName}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)", fontFamily: "'DM Mono', monospace" }}>
                      Code: {fund.schemeCode}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
