// @ts-nocheck
// Firebase configuration — falls back to localStorage if credentials not set
import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  reload,
} from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const isConfigured = apiKey && apiKey !== "your_api_key_here";

let auth = null;
let db = null;

if (isConfigured) {
  try {
    const firebaseConfig = {
      apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    };
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.warn("Firebase init failed, using localStorage fallback:", e.message);
  }
}

// ── localStorage fallback helpers ─────────────────────────────────────────────
const LS_USERS = "mm-users-v2";
function lsUsers() { try { return JSON.parse(localStorage.getItem(LS_USERS) || "[]"); } catch { return []; } }
function lsSave(users) { localStorage.setItem(LS_USERS, JSON.stringify(users)); }

// ── Auth helpers ──────────────────────────────────────────────────────────────

export async function registerUser(email, password, firstName, lastName) {
  if (auth) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await sendEmailVerification(cred.user);
    if (db) {
      await setDoc(doc(db, "users", cred.user.uid), {
        firstName, lastName, email, profileComplete: false, createdAt: Date.now(),
      });
    }
    return cred.user;
  }
  // localStorage fallback
  const users = lsUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw Object.assign(new Error("Email already in use"), { code: "auth/email-already-in-use" });
  }
  const uid = `local-${Date.now()}`;
  users.push({ uid, firstName, lastName, email: email.toLowerCase(), password, verified: false, profileComplete: false, createdAt: Date.now() });
  lsSave(users);
  return { uid, email, emailVerified: false };
}

export async function loginUser(email, password) {
  if (auth) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }
  // localStorage fallback
  const users = lsUsers();
  const u = users.find(x => x.email === email.toLowerCase() && x.password === password);
  if (!u) throw Object.assign(new Error("Invalid credentials"), { code: "auth/invalid-credential" });
  return { uid: u.uid, email: u.email, emailVerified: u.verified };
}

export async function logoutUser() {
  if (auth) { await signOut(auth); return; }
  // nothing needed for localStorage
}

export async function sendVerificationEmail(user) {
  if (auth && user?.sendEmailVerification) { await sendEmailVerification(user); return; }
  // localStorage: auto-mark verified
  const users = lsUsers();
  const i = users.findIndex(u => u.uid === user?.uid);
  if (i !== -1) { users[i].verified = true; lsSave(users); }
}

export async function sendPasswordReset(email) {
  if (auth) { await sendPasswordResetEmail(auth, email); return; }
  // localStorage: no-op (just pretend)
}

export async function reloadUser(user) {
  if (auth) { await reload(user); return auth.currentUser; }
  // localStorage: mark verified and return
  const users = lsUsers();
  const u = users.find(x => x.uid === user?.uid);
  if (u) { u.verified = true; lsSave(users); }
  return { ...user, emailVerified: true };
}

// ── Firestore user profile ────────────────────────────────────────────────────

export async function getUserProfile(uid) {
  if (db) {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data() : null;
  }
  // localStorage fallback
  const users = lsUsers();
  const u = users.find(x => x.uid === uid);
  if (!u) return null;
  const stored = localStorage.getItem(`mm-profile-${uid}`);
  if (stored) { try { return JSON.parse(stored); } catch { /* ignore */ } }
  return { firstName: u.firstName, lastName: u.lastName, email: u.email, profileComplete: u.profileComplete || false };
}

export async function saveUserProfile(uid, profile) {
  if (db) {
    await setDoc(doc(db, "users", uid), { ...profile, profileComplete: true }, { merge: true });
    return;
  }
  // localStorage fallback
  localStorage.setItem(`mm-profile-${uid}`, JSON.stringify({ ...profile, profileComplete: true }));
  const users = lsUsers();
  const i = users.findIndex(u => u.uid === uid);
  if (i !== -1) { users[i].profileComplete = true; lsSave(users); }
}

export { onAuthStateChanged };
