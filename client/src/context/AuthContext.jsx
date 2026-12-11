import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("carepoint_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Save user details
  const saveUser = useCallback((userData) => {
    setUser(userData);

    if (userData) {
      localStorage.setItem("carepoint_user", JSON.stringify(userData));
    } else {
      localStorage.removeItem("carepoint_user");
    }
  }, []);

  // Verify existing login session
  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const token = localStorage.getItem("carepoint_token");

      if (!token) {
        if (active) {
          saveUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const { data } = await api.get("/auth/me");

        if (active) {
          saveUser(data.user);
        }
      } catch (error) {
        console.error(
          "Session verification failed:",
          error.response?.data?.message || error.message,
        );

        if (active) {
          localStorage.removeItem("carepoint_token");
          localStorage.removeItem("carepoint_user");
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      active = false;
    };
  }, [saveUser]);

  // Login
  const login = async (credentials) => {
    try {
      const { data } = await api.post("/auth/login", credentials);

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server");
      }

      localStorage.setItem("carepoint_token", data.token);
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      saveUser(data.user);

      return data.user;
    } catch (error) {
      console.error(
        "Login failed:",
        error.response?.data?.message || error.message,
      );

      throw error;
    }
  };

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem("carepoint_token");
    localStorage.removeItem("carepoint_user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
  }, []);

  // Refresh logged-in user
  const refresh = async () => {
    try {
      const { data } = await api.get("/auth/me");

      saveUser(data.user);

      return data.user;
    } catch (error) {
      console.error("User refresh failed:", error);

      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refresh,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        isDoctor: user?.role === "doctor",
        isPatient: user?.role === "patient",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Auth Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
