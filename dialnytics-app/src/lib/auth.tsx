import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase, isConfigured } from "./supabase";
import type { Profile, Role } from "./types";

interface AuthState {
  loading: boolean;
  configured: boolean;
  session: any | null;
  profile: Profile | null;
  role: Role | null;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthState>(null as any);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  async function loadProfile(userId: string) {
    try {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      setProfile((data as Profile) || null);
    } catch {
      setProfile(null);
    }
  }

  async function refresh() {
    try {
      if (!isConfigured) return;
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      if (data.session?.user) await loadProfile(data.session.user.id);
    } catch {
      /* never hang the app on an auth/profile error */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // watchdog: never stay on "Loading…" forever
    const wd = setTimeout(() => setLoading(false), 8000);
    if (!isConfigured) { clearTimeout(wd); return; }
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, s) => {
      setSession(s);
      if (s?.user) await loadProfile(s.user.id);
      else setProfile(null);
    });
    return () => { clearTimeout(wd); sub.subscription.unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signIn(email: string, password: string) {
    if (!isConfigured) return { error: "Supabase is not configured on this deploy." };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    await refresh();
    return {};
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }

  const value: AuthState = {
    loading,
    configured: isConfigured,
    session,
    profile,
    role: profile?.role ?? null,
    signIn,
    signOut,
    refresh,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
