// ============================================================
// AUTH PROVIDER — Supabase session + role
// Ported from js/auth-ui.js + js/profile.js
// ============================================================
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    // 1. Load current session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session ?? null);
      setLoading(false);
    });

    // 2. Subscribe to auth changes
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s ?? null);
    });

    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  const user = session?.user ?? null;
  const meta = user?.user_metadata ?? {};
  const role = (meta.role || 'user').toLowerCase();
  const displayName =
    meta.display_name || meta.full_name || user?.email?.split('@')[0] || 'Voter';

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
  };

  const value = {
    session,
    user,
    role,
    displayName,
    loading,
    isAuthenticated: !!session,
    isAdmin: role === 'admin',
    isModerator: role === 'moderator',
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}