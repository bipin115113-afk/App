import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient, { setAuthToken } from "../api/apiClient";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiClient.get("/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => {
        setUser(null);
        setAuthToken(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const login = (newToken, authenticatedUser) => {
    setAuthToken(newToken);
    setToken(newToken);
    setUser(authenticatedUser || null);
    navigate("/dashboard");
  };

  const logout = async () => {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      setAuthToken(null);
      setToken(null);
      setUser(null);
      navigate("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, authLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
