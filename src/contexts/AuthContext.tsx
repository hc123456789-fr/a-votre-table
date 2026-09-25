import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AppRole = "client" | "chef" | "extra" | "admin";

interface ProfileData {
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  bio: string | null;
  location: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  roles: AppRole[];
  profile: ProfileData | null;
  signOut: () => Promise<void>;
  refreshRoles: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  roles: [],
  profile: null,
  signOut: async () => {},
  refreshRoles: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [profile, setProfile] = useState<ProfileData | null>(null);

  const fetchRoles = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    setRoles((data || []).map((r: any) => r.role as AppRole));
  };

  const fetchProfile = async (userId: string) => {
    const [{ data }, { data: phone }] = await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, avatar_url, bio, location")
        .eq("user_id", userId)
        .single(),
      (supabase as any).rpc("get_my_phone"),
    ]);
    setProfile(data ? { ...data, phone: (phone as string) ?? null } : null);
  };

  const refreshRoles = async () => {
    if (user) await fetchRoles(user.id);
  };

  useEffect(() => {
    const assignPendingRole = async (userId: string) => {
      const pending = localStorage.getItem("pending_role");
      if (!pending) return;
      const { data: existing } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      if (!existing || existing.length === 0) {
        await supabase.rpc("assign_role", { _user_id: userId, _role: pending as AppRole });
      }
      localStorage.removeItem("pending_role");
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          const blocking = _event === "SIGNED_IN" || _event === "INITIAL_SESSION";
          if (blocking) setLoading(true);
          setTimeout(async () => {
            try {
              await assignPendingRole(session.user.id);
              await fetchRoles(session.user.id);
            } finally {
              setLoading(false);
            }
            fetchProfile(session.user.id);
          }, 0);
        } else {
          setRoles([]);
          setProfile(null);
          setLoading(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
        fetchRoles(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setRoles([]);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, roles, profile, signOut, refreshRoles }}>
      {children}
    </AuthContext.Provider>
  );
};
