import { createContext, useContext, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getAuthRedirectUrl } from "@/lib/site";
import { applyDarkMode } from "@/lib/theme";
import { userSettingsQueryOptions } from "@/hooks/queries";

interface AuthState {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ error: string | null }>;
  signInWithProvider: (provider: "google" | "github") => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Sync dark mode preference from the shared user-settings cache so the
  // Settings page and auth boot don't issue separate requests.
  const { data: userSettings } = useQuery(userSettingsQueryOptions(session?.user?.id));
  useEffect(() => {
    if (!session?.user) {
      applyDarkMode(false);
      return;
    }
    if (userSettings) applyDarkMode(!!userSettings.dark_mode);
  }, [session?.user?.id, userSettings]);

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: getAuthRedirectUrl("/"),
      },
    });
    return { error: error?.message ?? null };
  };

  const signIn = async (email: string, password: string, rememberMe = true) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error && !rememberMe) {
      // Keep in-memory session but drop persisted storage so refresh logs out
      const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
      const ref = url?.match(/https:\/\/([^.]+)/)?.[1];
      if (ref) localStorage.removeItem(`sb-${ref}-auth-token`);
    }
    return { error: error?.message ?? null };
  };

  const signInWithProvider = async (provider: "google" | "github") => {
    await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: getAuthRedirectUrl("/") },
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signUp,
        signIn,
        signInWithProvider,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
