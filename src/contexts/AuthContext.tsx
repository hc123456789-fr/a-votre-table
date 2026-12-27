import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ user: null, isAdmin: false, loading: true, signOut: async () => {} });

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

// eslint-disable-next-line react-refresh/only-export-components
export const fetchIsAdmin = async (userId: string) => {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin");
  return Boolean(data?.length);
};

/** The only accounts are the team's: visitors never sign in. */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  /** Account whose rights are known, so that switching account never shows the previous rights. */
  const [rights, setRights] = useState<{ id: string; isAdmin: boolean } | null>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let current = true;
    fetchIsAdmin(userId)
      .catch(() => false)
      .then((isAdmin) => { if (current) setRights({ id: userId, isAdmin }); });
    return () => { current = false; };
  }, [userId]);

  const known = rights?.id === userId;
  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: Boolean(userId && known && rights?.isAdmin),
        loading: !ready || Boolean(userId && !known),
        signOut: async () => { await supabase.auth.signOut(); },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
