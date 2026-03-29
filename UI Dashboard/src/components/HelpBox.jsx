// @ts-nocheck
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, RefreshCw, Sparkles } from "lucide-react";

const GEMINI_KEY = "AIzaSyAAWK_7nEGYruZRF4aL7SQkXDDjNuIKI0M";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_KEY}`;

const SUGGESTED = [
  "What SIP amount should I start with?",
  "Which tax regime is better for me?",
  "How much life insurance do I need?",
  "Explain FIRE planning",
  "Best mutual funds for 10 years?",
  "How to reduce my tax liability?",
];

async function askGemini(question, fp = {}) {
  const context = fp.age
    ? `User context: Age ${fp.age}, Income ₹${fp.monthlyIncome || "unknown"}/mo, Expenses ₹${fp.monthlyExpenses || "unknown"}/mo, Risk: ${fp.riskTolerance || "Moderate"}, Goal: ${fp.primaryGoal || "Wealth Creation"}, Existing MF: ₹${fp.existingMF || 0}, PPF: ₹${fp.existingPPF || 0}.`
    : "";

  const prompt = `You are Money Mentor, an expert Indian personal finance advisor. ${context}

Answer the following question concisely and practically. Use Indian context (₹, NSE/BSE, SEBI, Indian tax laws). Format with bullet points where helpful. Keep it under 200 words.

Question: ${question}`;

  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });

  if (!res.ok) throw new Error("Gemini API error");
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't get an answer. Please try again.";
}

export default function HelpBox({ fp = {} }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I'm your Money Mentor AI. Ask me anything about SIP, tax, insurance, stocks, or FIRE planning." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q || loading) return;
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: q }]);
    setLoading(true);
    try {
      const answer = await askGemini(q, fp);
      setMessages(prev => [...prev, { role: "ai", text: answer }]);
    } catch {
      setMessages(prev => [...prev, { role: "ai", text: "Sorry, couldn't reach Gemini. Check your connection and try again." }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 1000,
          width: 56, height: 56, borderRadius: "50%", border: "none", cursor: "pointer",
          background: open ? "rgba(30,30,30,0.95)" : "linear-gradient(135deg,#6366f1,#a855f7)",
          boxShadow: open ? "0 4px 20px rgba(0,0,0,0.4)" : "0 8px 32px rgba(99,102,241,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.3s, box-shadow 0.3s",
        }}
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <X size={22} color="#fff" />
              </motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <MessageCircle size={24} color="#fff" />
              </motion.div>
          }
        </AnimatePresence>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            style={{
              position: "fixed", bottom: 96, right: 28, zIndex: 999,
              width: 380, maxHeight: 560,
              background: "rgba(8,8,8,0.97)", backdropFilter: "blur(20px)",
              border: "1px solid rgba(99,102,241,0.25)",
              borderRadius: 20, display: "flex", flexDirection: "column",
              boxShadow: "0 24px 80px rgba(0,0,0,0.7), 0 0 60px rgba(99,102,241,0.08)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{
              padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)",
              display: "flex", alignItems: "center", gap: 10,
              background: "linear-gradient(135deg,rgba(99,102,241,0.12),rgba(168,85,247,0.08))",
            }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Sparkles size={17} color="#fff" />
              </div>
              <div>
                <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 14, color: "#f1f5f9" }}>Money Mentor Help</p>
                <p style={{ fontSize: 11, color: "#64748b" }}>Powered by Gemini AI</p>
              </div>
              <button onClick={() => setMessages([{ role: "ai", text: "Hi! Ask me anything about your finances." }])}
                style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#64748b", padding: 4 }}
                title="Clear chat">
                <RefreshCw size={14} />
              </button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
                  style={{ display: "flex", gap: 8, flexDirection: m.role === "user" ? "row-reverse" : "row", alignItems: "flex-start" }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
                    background: m.role === "user" ? "rgba(99,102,241,0.2)" : "rgba(168,85,247,0.15)",
                    border: `1px solid ${m.role === "user" ? "rgba(99,102,241,0.4)" : "rgba(168,85,247,0.3)"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {m.role === "user" ? <User size={13} color="#818cf8" /> : <Bot size={13} color="#c084fc" />}
                  </div>
                  <div style={{
                    maxWidth: "82%", padding: "9px 13px", borderRadius: m.role === "user" ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
                    background: m.role === "user" ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${m.role === "user" ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.06)"}`,
                    fontSize: 13, lineHeight: 1.6, color: "#cbd5e1",
                    whiteSpace: "pre-wrap",
                  }}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Bot size={13} color="#c084fc" />
                  </div>
                  <div style={{ padding: "10px 14px", borderRadius: "4px 14px 14px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 5, alignItems: "center" }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#a855f7", animation: `pulse 0.8s ${i * 0.2}s ease-in-out infinite alternate` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Suggested questions */}
            {messages.length <= 1 && (
              <div style={{ padding: "0 14px 10px", display: "flex", flexWrap: "wrap", gap: 6 }}>
                {SUGGESTED.map((s, i) => (
                  <button key={i} onClick={() => send(s)}
                    style={{
                      padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 500,
                      background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)",
                      color: "#818cf8", cursor: "pointer", transition: "all 0.15s",
                    }}
                    onMouseEnter={e => { e.target.style.background = "rgba(99,102,241,0.18)"; }}
                    onMouseLeave={e => { e.target.style.background = "rgba(99,102,241,0.08)"; }}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{ padding: "10px 14px 14px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 14, padding: "8px 12px" }}>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask anything about your finances…"
                  rows={1}
                  style={{
                    flex: 1, background: "none", border: "none", outline: "none", resize: "none",
                    fontSize: 13, color: "#f1f5f9", lineHeight: 1.5, maxHeight: 80, overflowY: "auto",
                    fontFamily: "inherit",
                  }}
                />
                <button onClick={() => send()} disabled={!input.trim() || loading}
                  style={{
                    width: 32, height: 32, borderRadius: 10, border: "none", cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                    background: input.trim() && !loading ? "linear-gradient(135deg,#6366f1,#a855f7)" : "rgba(255,255,255,0.06)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    transition: "all 0.2s",
                  }}>
                  <Send size={14} color={input.trim() && !loading ? "#fff" : "#475569"} />
                </button>
              </div>
              <p style={{ fontSize: 10, color: "#334155", textAlign: "center", marginTop: 6 }}>Gemini AI · Not financial advice</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
