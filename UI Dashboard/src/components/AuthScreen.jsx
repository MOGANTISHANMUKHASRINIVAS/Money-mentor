// @ts-nocheck
import { useState } from "react";
import { motion as Motion } from "framer-motion";
import { Mail, Lock, LogIn, UserPlus, KeyRound, ArrowLeft, Send, RefreshCw } from "lucide-react";
import { registerUser, loginUser, reloadUser, sendVerificationEmail, sendPasswordReset, getUserProfile } from "../firebase";

const PENDING_EMAIL_KEY = "mm-pending-verify-email";

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("register"); // register | login | verify-pending | forgot | forgot-sent
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);

  const showInfo = (msg) => {
    setInfo(msg);
    setTimeout(() => setInfo(""), 5000);
  };

  const finalizeLogin = async (u) => {
    // try to get profile
    const profile = await getUserProfile(u.uid);
    onAuthenticated({
      uid: u.uid,
      email: u.email,
      firstName: profile?.firstName || firstName || u.displayName?.split(" ")[0] || "User",
      lastName: profile?.lastName || lastName || u.displayName?.split(" ")[1] || "",
      profileComplete: profile?.profileComplete || false,
      financialProfile: profile || null,
      verified: true,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      const u = await registerUser(email.trim(), password, firstName.trim(), lastName.trim());
      setPendingUser(u);
      localStorage.setItem(PENDING_EMAIL_KEY, u.email);
      setMode("verify-pending");
      showInfo("Verification email sent!");
    } catch (err) {
      setError(err.message || "Registration failed.");
    }
    setLoading(false);
  };

  const handleSendVerifyAgain = async () => {
    if (!pendingUser) return;
    setLoading(true);
    try {
      await sendVerificationEmail(pendingUser);
      showInfo(`Verification email sent again to ${pendingUser.email}.`);
    } catch (err) {
      setError(err.message || "Failed to resend.");
    }
    setLoading(false);
  };

  const handleVerifiedContinue = async () => {
    if (!pendingUser) {
      setMode("login");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const updatedUser = await reloadUser(pendingUser);
      if (updatedUser.emailVerified) {
        localStorage.removeItem(PENDING_EMAIL_KEY);
        await finalizeLogin(updatedUser);
      } else {
        setError("Email is not verified yet. Please check your inbox (and spam folder) and click the verification link.");
      }
    } catch (err) {
      setError(err.message || "Failed to verify.");
    }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!loginEmail.trim() || !loginPassword) {
      setError("Enter email and password.");
      return;
    }
    setLoading(true);
    try {
      const u = await loginUser(loginEmail.trim(), loginPassword);
      if (!u.emailVerified) {
        setPendingUser(u);
        localStorage.setItem(PENDING_EMAIL_KEY, u.email);
        setEmail(u.email);
        await sendVerificationEmail(u);
        setMode("verify-pending");
        showInfo("Please verify your email before logging in. A new link has been sent.");
      } else {
        await finalizeLogin(u);
      }
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    }
    setLoading(false);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!forgotEmail.trim()) {
      setError("Enter your email address to reset password.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordReset(forgotEmail.trim());
      setMode("forgot-sent");
      showInfo("");
    } catch (err) {
      setError(err.message || "Failed to send reset link.");
    }
    setLoading(false);
  };

  const inputStyle = { width: "100%", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: "var(--text-primary)", background: "rgba(0,0,0,0.35)", border: "1px solid rgba(220,38,38,0.25)", outline: "none" };
  const labelStyle = { display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 6, fontWeight: 500 };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "linear-gradient(145deg, #0a0a0a 0%, #1a0505 40%, #0d0d0d 100%)" }}>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", background: "radial-gradient(ellipse 70% 50% at 20% 0%, rgba(185,28,28,0.12) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 90% 90%, rgba(127,29,29,0.1) 0%, transparent 50%)" }} />

      <Motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420, borderRadius: 20, padding: 32, background: "rgba(10,10,10,0.85)", backdropFilter: "blur(16px)", border: "1px solid rgba(220,38,38,0.25)", boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 60px rgba(185,28,28,0.08)" }}>

        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 48, height: 48, margin: "0 auto 14px", borderRadius: 12, background: "linear-gradient(135deg, #b91c1c, #7f1d1d)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20, color: "#fff", boxShadow: "0 8px 24px rgba(185,28,28,0.35)" }}>₹</div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontSize: 22, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>Money Mentor</h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 6 }}>AI Finance Platform</p>
        </div>

        {mode !== "verify-pending" && mode !== "forgot" && mode !== "forgot-sent" && (
          <div style={{ display: "flex", gap: 8, marginBottom: 22, padding: 4, background: "rgba(0,0,0,0.4)", borderRadius: 12, border: "1px solid rgba(220,38,38,0.2)" }}>
            <button type="button" onClick={() => { setMode("login"); setError(""); }} style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: mode === "login" ? "linear-gradient(135deg, #b91c1c, #991b1b)" : "transparent", color: mode === "login" ? "#fff" : "var(--text-muted)" }}>
              <LogIn size={16} /> Sign in
            </button>
            <button type="button" onClick={() => { setMode("register"); setError(""); }} style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: mode === "register" ? "linear-gradient(135deg, #b91c1c, #991b1b)" : "transparent", color: mode === "register" ? "#fff" : "var(--text-muted)" }}>
              <UserPlus size={16} /> Create account
            </button>
          </div>
        )}

        {error && <p style={{ fontSize: 13, color: "#f87171", marginBottom: 12, textAlign: "center" }}>{error}</p>}
        {info && <p style={{ fontSize: 13, color: "#86efac", marginBottom: 12, textAlign: "center" }}>{info}</p>}

        {mode === "register" && (
          <form onSubmit={handleRegister}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div>
                <label style={labelStyle}>First name</label>
                <input className="inp auth-inp" style={inputStyle} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" autoComplete="given-name" disabled={loading} />
              </div>
              <div>
                <label style={labelStyle}>Last name</label>
                <input className="inp auth-inp" style={inputStyle} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" autoComplete="family-name" disabled={loading} />
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>Email</label>
              <div style={{ position: "relative" }}>
                <Mail size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input className="inp auth-inp" style={{ ...inputStyle, paddingLeft: 40 }} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" disabled={loading} />
              </div>
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input className="inp auth-inp" style={{ ...inputStyle, paddingLeft: 40 }} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" disabled={loading} />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: loading ? 0.7 : 1 }}>
              {loading ? <RefreshCw size={18} className="spin" /> : <Send size={18} />} Create account & verify
            </button>
            <p style={{ textAlign: "center", marginTop: 16, fontSize: 13 }}><button type="button" onClick={() => setMode("forgot")} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", textDecoration: "underline" }}>Forgot password?</button></p>
          </form>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>Email</label>
              <div style={{ position: "relative" }}>
                <Mail size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input className="inp auth-inp" style={{ ...inputStyle, paddingLeft: 40 }} type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" disabled={loading} />
              </div>
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input className="inp auth-inp" style={{ ...inputStyle, paddingLeft: 40 }} type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" disabled={loading} />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: loading ? 0.7 : 1 }}>
              {loading ? <RefreshCw size={18} className="spin" /> : <LogIn size={18} />} Sign in
            </button>
            <p style={{ textAlign: "center", marginTop: 16, fontSize: 13 }}><button type="button" onClick={() => setMode("forgot")} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", textDecoration: "underline" }}>Forgot password?</button></p>
          </form>
        )}

        {mode === "verify-pending" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 56, height: 56, margin: "0 auto 16px", borderRadius: "50%", background: "rgba(185,28,28,0.15)", border: "1px solid rgba(220,38,38,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}><Mail size={28} color="#f87171" /></div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Verify your email</h2>
            <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 20 }}>
              We sent a verification link to <strong style={{ color: "var(--text-primary)" }}>{localStorage.getItem(PENDING_EMAIL_KEY) || email}</strong>. Please check your inbox and click the link to verify.
            </p>
            <button type="button" disabled={loading} className="btn-primary" style={{ width: "100%", marginBottom: 10 }} onClick={handleVerifiedContinue}>
              {loading ? <RefreshCw size={16} className="spin" /> : "I've verified my email — continue"}
            </button>
            <button type="button" disabled={loading} className="btn-ghost" style={{ width: "100%" }} onClick={handleSendVerifyAgain}>
              Resend verification email
            </button>
            <button type="button" style={{ marginTop: 16, background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6 }} onClick={() => { setMode("login"); localStorage.removeItem(PENDING_EMAIL_KEY); }}>
              <ArrowLeft size={14} /> Back to sign in
            </button>
          </div>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgotSubmit}>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 18, lineHeight: 1.5 }}>Enter the email address associated with your account to receive a password reset link.</p>
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Email</label>
              <input className="inp auth-inp" style={inputStyle} type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" disabled={loading} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: loading ? 0.7 : 1 }}>
              {loading ? <RefreshCw size={18} className="spin" /> : <KeyRound size={18} />} Send reset link
            </button>
            <button type="button" style={{ width: "100%", marginTop: 12, background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 13, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={() => setMode("login")}>
              <ArrowLeft size={14} /> Back to sign in
            </button>
          </form>
        )}

        {mode === "forgot-sent" && (
          <div style={{ textAlign: "center" }}>
            <KeyRound size={40} color="#f87171" style={{ marginBottom: 16 }} />
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Check your inbox</h2>
            <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 20 }}>
              If an account matches <strong style={{ color: "var(--text-primary)" }}>{forgotEmail}</strong>, password reset instructions have been sent.
            </p>
            <button type="button" className="btn-primary" style={{ width: "100%" }} onClick={() => { setMode("login"); setForgotEmail(""); }}>
              Back to sign in
            </button>
          </div>
        )}
      </Motion.div>
    </div>
  );
}
