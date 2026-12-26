import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { AuthField, AuthLayout } from "../components/auth";
import { focusRing, text } from "../design/designTokens";

// หน้า Login — หน้าตาใหม่แบบ Split Screen
// ตรรกะเดิมทั้งหมด: useAuth().login() → สำเร็จ navigate("/") · ล้มเหลวแสดงข้อความเดิม
export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { darkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // มาจากหน้า Register หลังสมัครสำเร็จ
  const justRegistered = Boolean(location.state?.registered);

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const success = await login(email.trim(), password);

      if (success) {
        navigate("/");
      } else {
        setError(t("auth.invalidCredentials"));
      }
    } catch {
      setError(t("auth.loginFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div
        className={`rounded-3xl border p-6 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)] transition-colors sm:p-8 ${
          darkMode
            ? "border-white/[0.08] bg-[#111827]"
            : "border-slate-200 bg-white"
        }`}
      >
        <h1
          className={`text-2xl font-bold tracking-tight ${
            darkMode ? "text-white" : "text-[#0F172A]"
          }`}
        >
          {t("auth.loginTitle")}
        </h1>

        <p className={`mt-1 text-sm ${text.muted(darkMode)}`}>
          {t("auth.loginSubtitle")}
        </p>

        {justRegistered && (
          <p
            role="status"
            className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
              darkMode
                ? "border-green-900 bg-green-950/40 text-green-300"
                : "border-green-200 bg-green-50 text-green-700"
            }`}
          >
            {t("auth.justRegistered")}
          </p>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <AuthField
            id="email"
            label={t("auth.email")}
            type="email"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("auth.emailPlaceholder")}
            autoComplete="email"
          />

          <AuthField
            id="password"
            label={t("auth.password")}
            type="password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("auth.passwordPlaceholder")}
            autoComplete="current-password"
            showLabel={t("auth.showPassword")}
            hideLabel={t("auth.hidePassword")}
          />

          {error && (
            <p
              role="alert"
              className={`rounded-xl border px-4 py-3 text-sm ${
                darkMode
                  ? "border-red-900 bg-red-950/40 text-red-300"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing(
              darkMode
            )}`}
          >
            {loading ? t("auth.loggingIn") : t("auth.login")}
            {!loading && <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>

        <p
          className={`mt-6 text-center text-sm ${text.muted(darkMode)}`}
        >
          {t("auth.noAccount")}{" "}
          <Link
            to="/register"
            className={`font-semibold hover:underline ${focusRing(darkMode)} ${
              darkMode ? "text-blue-400" : "text-blue-600"
            }`}
          >
            {t("auth.goRegister")}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
