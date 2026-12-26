import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api, {
  getStoredToken,
  removeStoredToken,
  setStoredToken
} from "../config/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    await removeStoredToken();
    setUser(null);
    setToken(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const savedToken = await getStoredToken();
        if (!savedToken) {
          if (!cancelled) setLoading(false);
          return;
        }

        const res = await api.get("/auth/me", {
          headers: { Authorization: `Bearer ${savedToken}` }
        });

        if (!cancelled) {
          setUser(res.data.user);
          setToken(savedToken);
        }
      } catch {
        await removeStoredToken();
        if (!cancelled) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", {
      email: email.trim(),
      password
    });

    const jwtToken = res.data.token;
    const userData = res.data.user;

    await setStoredToken(jwtToken);
    setToken(jwtToken);
    setUser(userData);
    return userData;
  };

  const register = async (name, email, password) => {
    await api.post("/auth/register", {
      name: name.trim(),
      email: email.trim(),
      password
    });
    return login(email, password);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
