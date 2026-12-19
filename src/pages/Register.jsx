import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Lock, Mail, UserRound } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { AuthField, AuthLayout } from "../components/auth";
import { focusRing, text } from "../design/designTokens";

// หน้า Register — หน้าตาใหม่แบบ Split Screen
// คงสัญญาเดิม: POST /api/auth/register {name, email, password} → role "user" กำหนดโดย Backend
// ไม่ส่ง role จากฝั่งหน้าจอ และไม่บันทึก token ที่ตอบกลับ (พฤติกรรมเดิม)
export default function Register() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { darkMode } = useTheme();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const redirectTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError(t("auth.requiredFields"));
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError(t("auth.passwordMismatch"));
      return;
    }

    try {
      setLoading(true);

      await axios.post("http://localhost:5000/api/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password
      });

      setSuccess(t("auth.registerSuccess"));

      redirectTimer.current = setTimeout(() => {
        navigate("/login", { state: { registered: true } });
      }, 1600);
    } catch (err) {
      setError(
        err.response?.data?.message || t("auth.registerFailed")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div
        className={`rounded-3xl border p-6 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)] transition-colors sm:p-8 ${
          darkMode
            ? "border-zinc-700 bg-[#18181b]"
            : "border-slate-200 bg-white"
        }`}
      >
        <h1
          className={`text-2xl font-bold tracking-tight ${
            darkMode ? "text-white" : "text-[#0F172A]"
          }`}
        >
          {t("auth.registerTitle")}
        </h1>

        <p className={`mt-1 text-sm ${text.muted(darkMode)}`}>
          {t("auth.registerSubtitle")}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <AuthField
            id="name"
            label={t("auth.fullName")}
            type="text"
            icon={UserRound}
            value={form.name}
            onChange={handleChange}
            placeholder={t("auth.fullNamePlaceholder")}
            autoComplete="name"
          />

          <AuthField
            id="email"
            label={t("auth.email")}
            type="email"
            icon={Mail}
            value={form.email}
            onChange={handleChange}
            placeholder={t("auth.emailPlaceholder")}
            autoComplete="email"
          />

          <AuthField
            id="password"
            label={t("auth.password")}
            type="password"
            icon={Lock}
            value={form.password}
            onChange={handleChange}
            placeholder={t("auth.passwordPlaceholder")}
            autoComplete="new-password"
            hint={t("auth.passwordHint")}
            showLabel={t("auth.showPassword")}
            hideLabel={t("auth.hidePassword")}
          />

          <AuthField
            id="confirmPassword"
            label={t("auth.confirmPassword")}
            type="password"
            icon={Lock}
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder={t("auth.confirmPasswordPlaceholder")}
            autoComplete="new-password"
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

          {success && (
            <p
              role="status"
              className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                darkMode
                  ? "border-green-900 bg-green-950/40 text-green-300"
                  : "border-green-200 bg-green-50 text-green-700"
              }`}
            >
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || Boolean(success)}
            className={`mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing(
              darkMode
            )}`}
          >
            {loading ? t("auth.creatingAccount") : t("auth.register")}
            {!loading && !success && (
              <ArrowRight size={17} aria-hidden="true" />
            )}
          </button>
        </form>

        <p className={`mt-6 text-center text-sm ${text.muted(darkMode)}`}>
          {t("auth.haveAccount")}{" "}
          <Link
            to="/login"
            className={`font-semibold hover:underline ${focusRing(
              darkMode
            )} ${darkMode ? "text-blue-400" : "text-blue-600"}`}
          >
            {t("auth.goLogin")}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
