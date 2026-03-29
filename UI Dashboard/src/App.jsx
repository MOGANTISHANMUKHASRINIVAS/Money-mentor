// @ts-nocheck
import { useState } from 'react';
import AuthScreen from './components/AuthScreen';
import ProfileOnboarding from './components/ProfileOnboarding';
import AiMoneyMentor from './ai-money-mentor';
import { logoutUser } from './firebase';

function App() {
  const [session, setSession] = useState(null); // { uid, email, firstName, lastName, profileComplete, verified }

  const onAuthenticated = (data) => {
    setSession(data);
  };

  const onProfileComplete = (updatedSession) => {
    setSession(prev => ({ ...prev, ...updatedSession, profileComplete: true }));
  };

  const onLogout = async () => {
    try { await logoutUser(); } catch { /* ignore */ }
    setSession(null);
  };

  if (!session) {
    return <AuthScreen onAuthenticated={onAuthenticated} />;
  }

  // New user — profile not yet filled in
  if (!session.profileComplete) {
    return <ProfileOnboarding session={session} onComplete={onProfileComplete} onLogout={onLogout} />;
  }

  return <AiMoneyMentor userSession={session} onLogout={onLogout} />;
}

export default App;
