import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from "react";
import axios from "axios";

const AuthContext = createContext();

const API_URL = "http://localhost:5000/api/auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
    setToken(null);
  }, []);

  // ตรวจสอบ Token กับ Backend ตอนเปิดเว็บหรือรีเฟรช
  useEffect(() => {
    let cancelled = false;

    const verifyToken = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        if (!cancelled) {
          setUser(null);
          setToken(null);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${savedToken}`
          }
        });

        if (cancelled) return;

        const userData = response.data.user;

        setUser(userData);
        setToken(savedToken);
        localStorage.setItem("user", JSON.stringify(userData));
      } catch (error) {
        if (cancelled) return;

        // ล้างข้อมูลเฉพาะเมื่อ Token ถูกปฏิเสธ
        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          logout();
        } else {
          // กรณี Backend ปิดหรือเครือข่ายขัดข้อง
          // ไม่ลบ Token ที่อาจยังใช้งานได้
          setUser(null);
          setToken(savedToken);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    setLoading(true);
    verifyToken();

    return () => {
      cancelled = true;
    };
  }, [logout]);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        email: email.trim(),
        password
      });

      const userData = response.data.user;
      const jwtToken = response.data.token;

      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", jwtToken);

      setUser(userData);
      setToken(jwtToken);

      return true;
    } catch (error) {
      console.error(
        "Login failed:",
        error.response?.data || error.message
      );

      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}