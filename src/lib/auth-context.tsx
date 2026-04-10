"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";

interface AuthState {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthState>({ user: null, loading: true });

export function AuthProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    let isFirstEvent = true;
    let pendingInitialNullTimer: ReturnType<typeof setTimeout> | null = null;

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (!alive) return;
      setUser(nextUser);
      // Don't set loading=false here when authStateReady exists.
      // Firebase can briefly report null before rehydrating persistence/redirect.
      if (typeof (auth as any).authStateReady !== "function") {
        if (pendingInitialNullTimer) {
          clearTimeout(pendingInitialNullTimer);
          pendingInitialNullTimer = null;
        }

        if (isFirstEvent && !nextUser) {
          // Common on first load: transient null before the persisted session rehydrates.
          // Keep showing the loading UI briefly to prevent redirect loops.
          pendingInitialNullTimer = setTimeout(() => {
            if (!alive) return;
            setLoading(false);
          }, 350);
        } else {
          setLoading(false);
        }
      }

      isFirstEvent = false;
    });

    const ready = (auth as any).authStateReady;
    if (typeof ready === "function") {
      Promise.resolve()
        .then(() => ready.call(auth))
        .catch(() => undefined)
        .finally(() => {
          if (!alive) return;
          setLoading(false);
        });
    }

    return () => {
      alive = false;
      if (pendingInitialNullTimer) {
        clearTimeout(pendingInitialNullTimer);
        pendingInitialNullTimer = null;
      }
      unsubscribe();
    };
  }, []);

  const value = useMemo(() => ({ user, loading }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
