import React, { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext();
const AUTH_STORAGE_KEY = "realestate_auth_tokens";

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const getStoredTokens = () => {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !isJwtToken(parsed.access) || !isJwtToken(parsed.refresh)) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
};

const isJwtToken = (token) => {
  return typeof token === "string" && token.split(".").length === 3;
};

const storeTokens = (tokens) => {
  if (!tokens || !isJwtToken(tokens.access) || !isJwtToken(tokens.refresh)) {
    return;
  }
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(tokens));
};

const clearStoredTokens = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authTokens, setAuthTokens] = useState(getStoredTokens());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getAuthHeaders = (token) => ({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  });

  const logout = () => {
    setUser(null);
    setAuthTokens(null);
    clearStoredTokens();
  };

  const refreshAccessToken = async (refresh) => {
    if (!isJwtToken(refresh)) {
      console.warn("Refresh token is not a valid JWT", refresh);
      return null;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/auth/api/token/refresh/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh }),
        },
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      return data.access;
    } catch (err) {
      console.error("Token refresh failed:", err);
      return null;
    }
  };

  const fetchCurrentUser = async (accessToken, refreshToken) => {
    if (!accessToken) return null;

    let response = await fetch("http://127.0.0.1:8000/auth/api/me/", {
      method: "GET",
      headers: getAuthHeaders(accessToken),
    });

    if (response.status === 401 && refreshToken) {
      const newAccess = await refreshAccessToken(refreshToken);
      if (newAccess) {
        const nextTokens = { access: newAccess, refresh: refreshToken };
        setAuthTokens(nextTokens);
        storeTokens(nextTokens);
        response = await fetch("http://127.0.0.1:8000/auth/api/me/", {
          method: "GET",
          headers: getAuthHeaders(newAccess),
        });
      } else {
        logout();
        return null;
      }
    }

    if (response.ok) {
      return await response.json();
    }
    return null;
  };

  useEffect(() => {
    const checkCurrentUser = async () => {
      const tokens = getStoredTokens();
      if (!tokens || !tokens.access) {
        setLoading(false);
        return;
      }

      const currentUser = await fetchCurrentUser(tokens.access, tokens.refresh);
      if (currentUser) {
        setUser(currentUser);
        setAuthTokens(tokens);
      } else {
        logout();
      }
      setLoading(false);
    };

    checkCurrentUser();
  }, []);

  const login = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://127.0.0.1:8000/auth/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      if (response.ok && isJwtToken(data.access) && isJwtToken(data.refresh)) {
        const tokens = { access: data.access, refresh: data.refresh };
        setUser(data.user);
        setAuthTokens(tokens);
        storeTokens(tokens);
        return { success: true };
      }

      const message = data.error || data.detail || "Login failed";
      setError(message);
      logout();
      return { success: false, error: message };
    } catch (err) {
      setError("Network error: " + err.message);
      logout();
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://127.0.0.1:8000/auth/api/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok && isJwtToken(data.access) && isJwtToken(data.refresh)) {
        const tokens = { access: data.access, refresh: data.refresh };
        setUser(data.user);
        setAuthTokens(tokens);
        storeTokens(tokens);
        return { success: true };
      }

      const message = data.error || data.detail || "Registration failed";
      setError(message);
      logout();
      return { success: false, error: message };
    } catch (err) {
      setError("Network error: " + err.message);
      logout();
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    authTokens,
    loading,
    error,
    login,
    logout,
    register,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
