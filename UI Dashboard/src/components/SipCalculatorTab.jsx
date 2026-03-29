import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calculator, Brain, Check, ArrowRight } from "lucide-react";
import FundSearch from "./FundSearch";
import SIPInputs from "./SIPInputs";
import Results from "./Results";
import { fetchNAVHistory } from "../sip-utils/api";
import { calculateSIP } from "../sip-utils/sipCalculator";
import ProfileForm from "./ProfileForm";
import AdvisorReport from "./AdvisorReport";
import { analyzeProfile } from "../sip-utils/advisorEngine";

function ErrorBanner({ message, onClose }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="rounded-xl px-4 py-3.5 flex items-start gap-3" style={{ background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.15)" }}>
      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: "#f87171" }}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      </svg>
      <p className="text-sm flex-1" style={{ color: "#f87171" }}>{message}</p>
      <button onClick={onClose} style={{ color: "rgba(248,113,113,0.5)" }}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </motion.div>
  );
}

function StepBadge({ num, label, active, done }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all" style={{
        background: done ? "linear-gradient(135deg, #6366F1, #0EA5E9)" : active ? "rgba(99,102,241,0.2)" : "var(--surface-2)",
        border: `1px solid ${done || active ? "var(--gold)" : "var(--border)"}`,
        color: done ? "#fff" : active ? "var(--gold)" : "var(--text-muted)",
      }}>
        {done ? <Check size={12} /> : num}
      </div>
      <span className="text-xs hidden sm:block" style={{ color: active || done ? "var(--text-secondary)" : "var(--text-muted)" }}>{label}</span>
    </div>
  );
}

export default function SipCalculatorTab() {
  const [selectedFund, setSelectedFund] = useState(null);
  const [navData, setNavData] = useState(null);
  const [navLoading, setNavLoading] = useState(false);
  const [amount, setAmount] = useState("");
  const [duration, setDuration] = useState("");
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  
  const [activeTab, setActiveTab] = useState("calculator");
  const [advisorProfile, setAdvisorProfile] = useState(null);
  const [advisorReport, setAdvisorReport] = useState(null);
  const [pendingSearchQuery, setPendingSearchQuery] = useState("");

  const handleFundSelect = useCallback(async (fund) => {
    setSelectedFund(fund);
    setNavData(null);
    setResult(null);
    setError("");
    if (!fund) return;
    setNavLoading(true);
    try {
      const data = await fetchNAVHistory(fund.schemeCode);
      setNavData(data);
    } catch (e) {
      setError(e.message);
      setSelectedFund(null);
    } finally {
      setNavLoading(false);
    }
  }, []);

  const handleCalculate = useCallback(async () => {
    if (!navData) { setError("Please select a fund first."); return; }
    const amt = parseFloat(amount);
    const dur = parseInt(duration);
    if (isNaN(amt) || amt < 100) { setError("Monthly investment must be at least ₹100."); return; }
    if (isNaN(dur) || dur < 1) { setError("Duration must be at least 1 month."); return; }
    setCalculating(true);
    setError("");
    setResult(null);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const res = calculateSIP(navData.data, amt, dur);
      setResult(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setCalculating(false);
    }
  }, [navData, amount, duration]);

  const handleAnalyzeProfile = useCallback((profileData) => {
    setAdvisorProfile(profileData);
    const report = analyzeProfile(profileData);
    setAdvisorReport(report);
  }, []);

  const step1Done = !!selectedFund && !!navData;
  const step2Done = !!result;

  return (
    <motion.div className="slide-up" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="fixed inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99,102,241,0.07) 0%, transparent 70%)",
        zIndex: -1
      }} />

      <div>
        {/* Header */}
        <motion.div className="text-center mb-12" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-px flex-1 max-w-[64px]" style={{ background: "var(--border)" }} />
            <span className="text-xs tracking-widest uppercase font-medium" style={{ color: "var(--text-muted)" }}>Mutual Fund</span>
            <div className="h-px flex-1 max-w-[64px]" style={{ background: "var(--border)" }} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-3" style={{ fontFamily: "'Poppins', serif" }}>
            <span className="gold-text">SIP Calculator</span>
          </h1>
          <p className="text-sm max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>
            {activeTab === "calculator" ? "Calculate real historical returns of your Systematic Investment Plan using live NAV data from AMFI." : "Get personalized AI advice and SIP strategy based on your financial profile and goals."}
          </p>
        </motion.div>

        {/* Tab Toggle */}
        <motion.div className="flex justify-center mb-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.4 }}>
          <div className="flex p-1.5 rounded-full border border-[var(--border)]" style={{ background: "var(--surface-2)" }}>
            <button
              onClick={() => setActiveTab("calculator")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "calculator" ? "shadow-sm" : "hover:text-white"}`}
              style={activeTab === "calculator" ? { background: "rgba(99,102,241,0.15)", color: "var(--gold)" } : { color: "var(--text-muted)" }}
            >
              <Calculator size={14} /> SIP Calculator
            </button>
            <button
              onClick={() => setActiveTab("advisor")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "advisor" ? "shadow-sm" : "hover:text-white"}`}
              style={activeTab === "advisor" ? { background: "rgba(99,102,241,0.15)", color: "var(--gold)" } : { color: "var(--text-muted)" }}
             >
              <Brain size={14} /> AI Advisor
            </button>
          </div>
        </motion.div>

        {activeTab === "calculator" ? (
          <>
        {/* Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <StepBadge num="1" label="Select Fund" active={!step1Done} done={step1Done} />
          <div className="h-px w-8 sm:w-16" style={{ background: "var(--border)" }} />
          <StepBadge num="2" label="Set Parameters" active={step1Done && !step2Done} done={step2Done} />
          <div className="h-px w-8 sm:w-16" style={{ background: "var(--border)" }} />
          <StepBadge num="3" label="View Results" active={step2Done} done={false} />
        </div>

        <div className={`grid gap-6 ${result ? "lg:grid-cols-2" : "max-w-2xl mx-auto"}`}>
          <div className="space-y-5">
            <div className="rounded-2xl p-5 sm:p-6" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <FundSearch onSelect={handleFundSelect} selectedFund={selectedFund} pendingQuery={pendingSearchQuery} />

              {navLoading && (
                <div className="mt-4 rounded-xl p-4" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 border-2 rounded-full animate-spin flex-shrink-0" style={{ borderColor: "var(--border)", borderTopColor: "var(--gold)" }} />
                    <span className="text-sm" style={{ color: "var(--text-muted)" }}>Fetching NAV history…</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {[70, 50, 85].map((w, i) => (
                      <div key={i} className="h-2.5 rounded shimmer" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                </div>
              )}

              {selectedFund && navData && !navLoading && (
                <div className="mt-4 rounded-xl px-4 py-3 flex items-center gap-3" style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)" }}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: "#4ade80" }} />
                  <div className="min-w-0">
                    <p className="text-xs truncate font-medium" style={{ color: "var(--text-secondary)" }}>{selectedFund.schemeName}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {navData.data.length} NAV records · Latest: ₹{parseFloat(navData.data[0]?.nav).toFixed(2)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <motion.div className="rounded-2xl p-5 sm:p-6" style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              opacity: !selectedFund || !navData ? 0.5 : 1,
              pointerEvents: !selectedFund || !navData ? "none" : "auto",
              transition: "opacity 0.3s",
            }}>
              <SIPInputs
                amount={amount}
                setAmount={setAmount}
                duration={duration}
                setDuration={setDuration}
                onCalculate={handleCalculate}
                loading={calculating}
                disabled={!selectedFund || !navData}
              />
            </motion.div>

            <AnimatePresence>
              {error && <ErrorBanner message={error} onClose={() => setError("")} />}
            </AnimatePresence>
          </div>

          {result && (
            <div>
              <Results result={result} fundMeta={selectedFund} />
            </div>
          )}
        </div>
        </>
        ) : (
          <div className={`grid gap-6 ${advisorReport ? "lg:grid-cols-2" : "max-w-2xl mx-auto"}`}>
            <div>
                <ProfileForm onAnalyze={handleAnalyzeProfile} />
            </div>
            {advisorReport && (
                <div>
                   <AdvisorReport 
                     report={advisorReport} 
                     profile={advisorProfile} 
                     onSelectFund={(fund) => { 
                       setPendingSearchQuery(fund); 
                       setActiveTab("calculator"); 
                     }} 
                   />
                </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-16 text-center">
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Data sourced from <span style={{ color: "var(--gold)" }}>MFAPI.in</span> · Historical NAV from AMFI India · Past performance does not guarantee future results.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
