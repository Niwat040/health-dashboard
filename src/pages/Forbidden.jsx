import { ShieldAlert, ArrowLeft, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Forbidden() {
  const { logout } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div
        className={`w-full max-w-md rounded-2xl border p-8 text-center ${
          darkMode
            ? "bg-slate-900 border-slate-700 text-white"
            : "bg-white border-slate-200 text-slate-900 shadow-sm"
        }`}
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
          <ShieldAlert size={28} />
        </div>

        <h1 className="text-xl font-bold">
          403 — Forbidden
        </h1>

        <p
          className={`mt-2 text-sm ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          คุณไม่มีสิทธิ์เข้าถึงหน้านี้
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={() => navigate("/")}
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              darkMode
                ? "bg-slate-800 hover:bg-slate-700"
                : "bg-slate-100 hover:bg-slate-200"
            }`}
          >
            <ArrowLeft size={18} />
            กลับหน้าหลัก
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
          >
            <LogOut size={18} />
            ออกจากระบบ
          </button>
        </div>
      </div>
    </div>
  );
}
