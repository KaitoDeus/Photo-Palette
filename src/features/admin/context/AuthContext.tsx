import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AdminUser } from "../types";
import { api } from "../../../services/api";

interface AuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isCheckingSession: boolean;
  login: (
    username: string,
    password: string,
  ) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);

  const refreshSession = useCallback(async () => {
    setIsCheckingSession(true);
    const res = await api.auth.me();
    if (res.success && res.data) {
      setUser(res.data);
    } else {
      setUser(null);
    }
    setIsCheckingSession(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api.auth.me().then((res) => {
      if (cancelled) return;
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        setUser(null);
      }
      setIsCheckingSession(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await api.auth.login(username.trim(), password);
    if (res.success && res.data) {
      setUser(res.data);
      return { ok: true };
    }
    return {
      ok: false,
      message:
        res.message || "Không thể đăng nhập. Vui lòng kiểm tra tài khoản hoặc kết nối API.",
    };
  }, []);

  const logout = useCallback(async () => {
    await api.auth.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isCheckingSession,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
