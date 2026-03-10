import { createContext, useContext, useMemo, useState } from "react";
import { http, getErrorMessage } from "../api/http";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading] = useState(false);
  const [authError, setAuthError] = useState("");

  const saveSession = (token, userData) => {
    localStorage.setItem("garagehub_token", token);
    localStorage.setItem("garagehub_user", JSON.stringify(userData));
    setUser(userData);
  };

  const clearSession = () => {
    localStorage.removeItem("garagehub_token");
    localStorage.removeItem("garagehub_user");
    setUser(null);
  };

  const login = async (payload) => {
    try {
      setAuthError("");
      const { data } = await http.post("/api/auth/login", {
        ...payload,
        email: payload.email.trim().toLowerCase()
      });
      saveSession(data.data.token, data.data.user);
      return true;
    } catch (error) {
      setAuthError(getErrorMessage(error));
      return false;
    }
  };

  const signup = async (payload) => {
    try {
      setAuthError("");
      const { data } = await http.post("/api/auth/signup", {
        ...payload,
        email: payload.email.trim().toLowerCase()
      });
      saveSession(data.data.token, data.data.user);
      return true;
    } catch (error) {
      setAuthError(getErrorMessage(error));
      return false;
    }
  };

  const logout = () => {
    clearSession();
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      login,
      signup,
      logout
    }),
    [user, loading, authError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
