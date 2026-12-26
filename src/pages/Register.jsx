import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  Lock,
  Mail,
  UserRound,
  Stethoscope,
  Building2,
  Award,
  FileText
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { AuthField, AuthLayout } from "../components/auth";
import { border, focusRing, surfaceMuted, text } from "../design/designTokens";

export default function Register() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const isEn = language === "en";
  const { darkMode } = useTheme();

  const [accountType, setAccountType] = useState("patient");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    licenseNumber: "",
    specialty: "",
    hospital: "",
    note: ""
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

    if (
      accountType === "doctor" &&
      (!form.licenseNumber.trim() ||
        !form.specialty.trim() ||
        !form.hospital.trim())
    ) {
      setError(
        isEn
          ? "Please fill in your medical license number, specialty, and hospital."
          : "กรุณากรอกเลขใบประกอบวิชาชีพ ความเชี่ยวชาญ และโรงพยาบาลให้ครบถ้วน"
      );
      return;
    }

    try {
      setLoading(true);

      // 1. สมัครบัญชีตาม API เดิม (Backend กำหนด role: "user")
      await axios.post("http://localhost:5000/api/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password
      });

      // 2. หากเลือกสมัครเป็นแพทย์ ให้ส่งใบสมัครแพทย์ต่อทันที (ใช้ API เดิม)
      if (accountType === "doctor") {
        const loginRes = await axios.post("http://localhost:5000/api/auth/login", {
          email: form.email.trim(),
          password: form.password
        });
        const tempToken = loginRes.data?.token;

        if (tempToken) {
          await axios.post(
            "http://localhost:5000/api/doctor-application",
            {
              licenseNumber: form.licenseNumber.trim(),
              specialty: form.specialty.trim(),
              hospital: form.hospital.trim(),
              note: form.note.trim()
            },
            {
              headers: {
                Authorization: `Bearer ${tempToken}`
              }
            }
          );
        }

        setSuccess(
          isEn
            ? "Doctor account registered and application submitted for admin review."
            : "สมัครสมาชิกและส่งใบสมัครแพทย์เรียบร้อยแล้ว รอผู้ดูแลระบบตรวจสอบ"
        );
      } else {
        setSuccess(t("auth.registerSuccess"));
      }

      redirectTimer.current = setTimeout(() => {
        navigate("/login", { state: { registered: true } });
      }, 1800);
    } catch (err) {
      setError(err.response?.data?.message || t("auth.registerFailed"));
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
            darkMode ? "text-slate-100" : "text-[#0F172A]"
          }`}
        >
          {t("auth.registerTitle")}
        </h1>

        <p className={`mt-1 text-sm ${text.muted(darkMode)}`}>
          {t("auth.registerSubtitle")}
        </p>

        {/* Role Selector Tabs */}
        <div
          className={`mt-5 grid grid-cols-2 gap-1.5 rounded-2xl border p-1 ${border(
            darkMode
          )} ${surfaceMuted(darkMode)}`}
          role="tablist"
          aria-label={isEn ? "Select account type" : "เลือกประเภทบัญชี"}
        >
          <button
            type="button"
            role="tab"
            aria-selected={accountType === "patient"}
            onClick={() => {
              setAccountType("patient");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs sm:text-sm font-semibold transition-all ${focusRing(
              darkMode
            )} ${
              accountType === "patient"
                ? "bg-blue-600 text-white shadow-sm"
                : text.muted(darkMode)
            }`}
          >
            <UserRound size={16} aria-hidden="true" />
            <span>{isEn ? "Patient / User" : "ผู้ใช้งานทั่วไป"}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={accountType === "doctor"}
            onClick={() => {
              setAccountType("doctor");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs sm:text-sm font-semibold transition-all ${focusRing(
              darkMode
            )} ${
              accountType === "doctor"
                ? "bg-blue-600 text-white shadow-sm"
                : text.muted(darkMode)
            }`}
          >
            <Stethoscope size={16} aria-hidden="true" />
            <span>{isEn ? "Doctor" : "แพทย์ (Doctor)"}</span>
          </button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4">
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

          {/* Doctor Verification Fields */}
          {accountType === "doctor" && (
            <div
              className={`space-y-4 rounded-2xl border p-4 ${border(
                darkMode
              )} ${surfaceMuted(darkMode)}`}
            >
              <p className={`text-xs font-semibold ${text.primary(darkMode)}`}>
                {isEn
                  ? "Medical Credentials (Verified by Admin)"
                  : "ข้อมูลยืนยันวิชาชีพแพทย์ (ตรวจสอบโดยผู้ดูแลระบบ)"}
              </p>

              <AuthField
                id="licenseNumber"
                label={isEn ? "Medical License No." : "เลขใบประกอบวิชาชีพ (เลข ว.)"}
                type="text"
                icon={Award}
                value={form.licenseNumber}
                onChange={handleChange}
                placeholder={isEn ? "e.g. MD-12345" : "เช่น ว.12345"}
              />

              <AuthField
                id="specialty"
                label={isEn ? "Specialty" : "ความเชี่ยวชาญ"}
                type="text"
                icon={Stethoscope}
                value={form.specialty}
                onChange={handleChange}
                placeholder={
                  isEn ? "e.g. Internal Medicine" : "เช่น อายุรกรรม, เวชศาสตร์ครอบครัว"
                }
              />

              <AuthField
                id="hospital"
                label={isEn ? "Hospital / Clinic" : "โรงพยาบาล / คลินิก"}
                type="text"
                icon={Building2}
                value={form.hospital}
                onChange={handleChange}
                placeholder={isEn ? "Hospital name" : "ชื่อโรงพยาบาลหรือคลินิก"}
              />

              <AuthField
                id="note"
                label={isEn ? "Additional Note (Optional)" : "หมายเหตุเพิ่มเติม (ไม่บังคับ)"}
                type="text"
                icon={FileText}
                value={form.note}
                onChange={handleChange}
                placeholder={isEn ? "Optional note for admin" : "ข้อมูลเพิ่มเติมสำหรับผู้ดูแลระบบ"}
              />
            </div>
          )}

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
                  ? "border-emerald-900 bg-emerald-950/40 text-emerald-300"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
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
            {loading
              ? t("auth.creatingAccount")
              : accountType === "doctor"
                ? isEn
                  ? "Register & Submit Doctor Application"
                  : "สมัครสมาชิกและส่งใบสมัครแพทย์"
                : t("auth.register")}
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
