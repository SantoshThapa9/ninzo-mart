"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient } from "./client";

const AuthContext = createContext({
  user: null,
  accountType: null,
  accountSuspended: false,
  adminVerified: false,
  status: "loading",
  refreshProfile: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accountType, setAccountType] = useState(null);
  const [accountSuspended, setAccountSuspended] = useState(false);
  const [adminVerified, setAdminVerified] = useState(false);
  const [status, setStatus] = useState("loading");
  const profileRequestId = useRef(0);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const syncUser = (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setStatus(nextUser ? "authenticated" : "unauthenticated");
    };

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error("Failed to load Supabase user:", error.message);
      syncUser(data?.session?.user || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user || null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    const requestId = ++profileRequestId.current;
    const supabase = createClient();
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();
    if (authError) throw authError;
    const currentUser = session?.user;
    if (!currentUser) {
      if (requestId === profileRequestId.current) {
        setAccountType(null);
        setAccountSuspended(false);
        setAdminVerified(false);
      }
      return;
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("account_type,is_suspended")
      .eq("id", currentUser.id)
      .maybeSingle();
    if (error) throw error;
    if (requestId !== profileRequestId.current) return;

    if (profile?.is_suspended) {
      setAccountType(null);
      setAccountSuspended(true);
      setAdminVerified(false);
    } else if (profile?.account_type === "admin") {
      setAccountSuspended(false);
      if (requestId !== profileRequestId.current) return;
      setAccountType(profile.account_type);
      setAdminVerified(true);
    } else {
      setAccountSuspended(false);
      setAccountType(profile?.account_type || null);
      setAdminVerified(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.id) {
      profileRequestId.current += 1;
      setAccountType(null);
      setAccountSuspended(false);
      setAdminVerified(false);
      return;
    }

    refreshProfile().catch((error) =>
      console.error("Failed to refresh account access:", error.message),
    );
  }, [refreshProfile, user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`profile-role:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user.id}`,
        },
        () => {
          refreshProfile().catch((error) =>
            console.error("Failed to refresh changed account role:", error.message),
          );
        },
      )
      .subscribe();

    const refreshOnVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshProfile().catch((error) =>
          console.error("Failed to refresh account role:", error.message),
        );
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refreshProfile().catch((error) =>
          console.error("Failed to refresh account role:", error.message),
        );
      }
    }, 30000);

    document.addEventListener("visibilitychange", refreshOnVisibility);
    window.addEventListener("focus", refreshOnVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshOnVisibility);
      window.removeEventListener("focus", refreshOnVisibility);
      supabase.removeChannel(channel);
    };
  }, [refreshProfile, user?.id]);

  const value = useMemo(
    () => ({
      user,
      accountType,
      accountSuspended,
      adminVerified,
      status,
      refreshProfile,
      signOut: async () => {
        const { error } = await createClient().auth.signOut();
        if (error) throw error;
      },
    }),
    [user, accountType, accountSuspended, adminVerified, status, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useSupabaseAuth() {
  return useContext(AuthContext);
}
