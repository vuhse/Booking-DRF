import { useEffect, useState } from "react";
import { authApi, getAccessToken, setAccessToken } from "../api/client";
import { AuthContext as C } from "./auth-context";
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("booking_user"));
    } catch {
      return null;
    }
  });
  // The short lived access token stays in memory; persisting refresh improves continuity but carries the usual XSS tradeoff.
  useEffect(() => {
    const expired = () => {
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem("booking_user");
    };
    window.addEventListener("session-expired", expired);
    return () => window.removeEventListener("session-expired", expired);
  }, []);
  const establish = (tokens, profile) => {
    setAccessToken(tokens.access);
    localStorage.setItem("booking_refresh", tokens.refresh);
    localStorage.setItem("booking_user", JSON.stringify(profile));
    setUser(profile);
  };
  const login = async (v) => {
    const d = await authApi.login(v);
    establish(d, { name: v.email.split("@")[0], email: v.email });
  };
  const register = async (v) => {
    const d = await authApi.register(v);
    establish(d.tokens, {
      name: `${v.first_name} ${v.last_name}`,
      email: v.email,
    });
  };
  const logout = async () => {
    const refresh = localStorage.getItem("booking_refresh");
    try {
      if (getAccessToken()) await authApi.logout(refresh);
    } finally {
      setAccessToken(null);
      localStorage.removeItem("booking_refresh");
      localStorage.removeItem("booking_user");
      setUser(null);
    }
  };
  return (
    <C.Provider value={{ user, login, register, logout }}>
      {children}
    </C.Provider>
  );
}
