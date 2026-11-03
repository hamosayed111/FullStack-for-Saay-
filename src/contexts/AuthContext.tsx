import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { apiFetch, logoutRequest, AUTH_LOST_EVENT } from "@/lib/api";
import { toast } from "sonner";

type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: (all?: boolean) => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Failed to fetch user:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const logout = async (all = false) => {
    await logoutRequest(all);
    setUser(null);
  };

  useEffect(() => {
    refreshUser();
    const onLost = (e: Event) => {
      const code = (e as CustomEvent).detail?.code;
      setUser(null);
      if (code === "REUSE_DETECTED") toast("For your security, please sign in again.");
    };
    window.addEventListener(AUTH_LOST_EVENT, onLost);
    return () => window.removeEventListener(AUTH_LOST_EVENT, onLost);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  return useContext(AuthContext);
};
