import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authApi } from "../api/auth";
import type { User } from "../types";

type Auth = { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void };
const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  function logout() {
    sessionStorage.removeItem("access_token");
    setUser(null);
  }
  useEffect(() => {
    // Replace the previous prototype's persistent token with a tab-scoped session.
    localStorage.removeItem("access_token");
    window.addEventListener("session-expired", logout);
    if (sessionStorage.getItem("access_token")) {
      authApi.me().then(setUser).catch(logout).finally(() => setLoading(false));
    } else setLoading(false);
    return () => window.removeEventListener("session-expired", logout);
  }, []);
  async function login(email: string, password: string) {
    const result = await authApi.login(email, password);
    sessionStorage.setItem("access_token", result.token);
    try { setUser(await authApi.me()); }
    catch (error) { logout(); throw error; }
  }
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider is missing");
  return context;
}
