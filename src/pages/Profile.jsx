import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Activity,
  Scale,
  Gauge,
  HeartPulse,
  CalendarDays,
  Settings,
  Stethoscope
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useHealth } from "../context/HealthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import {
  accent,
  border,
  container,
  focusRing,
  iconTile,
  radii,
  sectionTitle,
  surface,
  surfaceMuted,
  text
} from "../design/designTokens";

function isValidNumber(v) {
  return v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
}

function formatDateByLang(dateValue, isEn) {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(isEn ? "en-GB" : "th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function formatBP(rec) {
  if (!rec) return "—";
  if (isValidNumber(rec.systolicBP) && isValidNumber(rec.diastolicBP)) {
    return `${Number(rec.systolicBP)}/${Number(rec.diastolicBP)} mmHg`;
  }
  if (rec.bloodPressure !== null && rec.bloodPressure !== undefined && String(rec.bloodPressure).trim() !== "") {
    return `${rec.bloodPressure} mmHg`;
  }
  return "—";
}

export default function Profile() {
  const { user } = useAuth();
  const { records } = useHealth();
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";

  const latestRecord = useMemo(() => {
    if (!records || records.length === 0) return null;
    const sorted = [...records].sort(
      (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
    );
    return sorted[sorted.length - 1];
  }, [records]);

  const displayName = user?.name?.trim() || (isEn ? "User" : "ผู้ใช้งาน");
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className={`${container} space-y-6`}>
      {/* Profile Hero Card */}
      <header
        className={`border p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <div
              aria-hidden="true"
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold ${
                darkMode
                  ? "bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30"
                  : "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
              }`}
            >
              {initial}
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className={`text-xl sm:text-2xl font-bold truncate ${text.primary(
                    darkMode
                  )}`}
                >
                  {displayName}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${accent.softBg(
                    darkMode
                  )}`}
                >
                  <ShieldCheck size={13} aria-hidden="true" />
                  <span>{isEn ? "Patient (user)" : "ผู้ใช้งานทั่วไป (Patient)"}</span>
                </span>
              </div>

              <p className={`text-sm truncate ${text.muted(darkMode)}`}>
                {user?.email || "—"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/settings"
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${border(
                darkMode
              )} ${text.primary(darkMode)} ${focusRing(darkMode)}`}
            >
              <Settings size={16} aria-hidden="true" />
              <span>{isEn ? "Settings" : "ตั้งค่า"}</span>
            </Link>

            <Link
              to="/doctor-application"
              className={`inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 ${focusRing(
                darkMode
              )}`}
            >
              <Stethoscope size={16} aria-hidden="true" />
              <span>{isEn ? "Apply as Doctor" : "สมัครเป็นแพทย์"}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Account Information */}
        <section
          aria-label={isEn ? "Account Information" : "ข้อมูลบัญชีผู้ใช้"}
          className={`border p-5 sm:p-6 shadow-sm space-y-4 ${radii.card} ${surface(
            darkMode
          )}`}
        >
          <div className="flex items-center gap-3">
            <div className={iconTile(darkMode, "h-10 w-10")} aria-hidden="true">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className={sectionTitle(darkMode)}>
                {isEn ? "Account Information" : "ข้อมูลบัญชีผู้ใช้"}
              </h2>
              <p className={`text-xs ${text.muted(darkMode)}`}>
                {isEn
                  ? "Verified account details from your session"
                  : "ข้อมูลบัญชีจริงจากระบบยืนยันตัวตน"}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${border(
                darkMode
              )} ${surfaceMuted(darkMode)}`}
            >
              <span className={`inline-flex items-center gap-2 text-xs font-medium ${text.muted(darkMode)}`}>
                <UserRound size={15} aria-hidden="true" />
                {isEn ? "Full Name" : "ชื่อผู้ใช้งาน"}
              </span>
              <span className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                {displayName}
              </span>
            </div>

            <div
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${border(
                darkMode
              )} ${surfaceMuted(darkMode)}`}
            >
              <span className={`inline-flex items-center gap-2 text-xs font-medium ${text.muted(darkMode)}`}>
                <Mail size={15} aria-hidden="true" />
                {isEn ? "Email" : "อีเมล"}
              </span>
              <span className={`text-sm font-semibold truncate ${text.primary(darkMode)}`}>
                {user?.email || "—"}
              </span>
            </div>

            <div
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${border(
                darkMode
              )} ${surfaceMuted(darkMode)}`}
            >
              <span className={`inline-flex items-center gap-2 text-xs font-medium ${text.muted(darkMode)}`}>
                <ShieldCheck size={15} aria-hidden="true" />
                {isEn ? "Account Role" : "บทบาทบัญชี"}
              </span>
              <span className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                {user?.role || "user"}
              </span>
            </div>
          </div>
        </section>

        {/* Latest Health Snapshot */}
        <section
          aria-label={isEn ? "Latest Health Snapshot" : "สรุปสุขภาพล่าสุด"}
          className={`border p-5 sm:p-6 shadow-sm space-y-4 ${radii.card} ${surface(
            darkMode
          )}`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={iconTile(darkMode, "h-10 w-10")} aria-hidden="true">
                <Activity size={20} />
              </div>
              <div>
                <h2 className={sectionTitle(darkMode)}>
                  {isEn ? "Latest Health Snapshot" : "สรุปสุขภาพล่าสุด"}
                </h2>
                <p className={`text-xs ${text.muted(darkMode)}`}>
                  {latestRecord
                    ? isEn
                      ? `Recorded on ${formatDateByLang(latestRecord.date, isEn)}`
                      : `บันทึกล่าสุดเมื่อ ${formatDateByLang(latestRecord.date, isEn)}`
                    : isEn
                      ? "No health records yet"
                      : "ยังไม่มีบันทึกข้อมูลสุขภาพ"}
                </p>
              </div>
            </div>

            <Link
              to="/records"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {isEn ? "Update" : "อัปเดตข้อมูล"}
            </Link>
          </div>

          {!latestRecord ? (
            <div
              className={`rounded-xl border p-6 text-center ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`text-sm font-medium ${text.primary(darkMode)}`}>
                {isEn ? "No health records found" : "ยังไม่มีข้อมูลสุขภาพที่บันทึกไว้"}
              </p>
              <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                {isEn
                  ? "Add your first health record to see your summary here."
                  : "เพิ่มบันทึกข้อมูลสุขภาพแรกของคุณเพื่อดูสรุปที่นี่"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div
                className={`rounded-xl border p-3.5 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`inline-flex items-center gap-1.5 text-xs ${text.muted(darkMode)}`}>
                  <Scale size={14} aria-hidden="true" />
                  {isEn ? "Weight" : "น้ำหนัก"}
                </p>
                <p className={`mt-1 text-lg font-bold ${text.primary(darkMode)}`}>
                  {isValidNumber(latestRecord.weight)
                    ? `${Number(latestRecord.weight).toFixed(1)} kg`
                    : "—"}
                </p>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`inline-flex items-center gap-1.5 text-xs ${text.muted(darkMode)}`}>
                  <Activity size={14} aria-hidden="true" />
                  BMI
                </p>
                <p className={`mt-1 text-lg font-bold ${text.primary(darkMode)}`}>
                  {isValidNumber(latestRecord.bmi)
                    ? Number(latestRecord.bmi).toFixed(1)
                    : "—"}
                </p>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`inline-flex items-center gap-1.5 text-xs ${text.muted(darkMode)}`}>
                  <Gauge size={14} aria-hidden="true" />
                  {isEn ? "Blood Pressure" : "ความดันโลหิต"}
                </p>
                <p className={`mt-1 text-lg font-bold ${text.primary(darkMode)}`}>
                  {formatBP(latestRecord)}
                </p>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`inline-flex items-center gap-1.5 text-xs ${text.muted(darkMode)}`}>
                  <HeartPulse size={14} aria-hidden="true" />
                  {isEn ? "Heart Rate" : "ชีพจร"}
                </p>
                <p className={`mt-1 text-lg font-bold ${text.primary(darkMode)}`}>
                  {isValidNumber(latestRecord.heartRate)
                    ? `${Number(latestRecord.heartRate)} bpm`
                    : "—"}
                </p>
              </div>
            </div>
          )}

          <div className={`flex items-center gap-1.5 text-xs ${text.muted(darkMode)}`}>
            <CalendarDays size={13} aria-hidden="true" />
            <span>
              {isEn
                ? `Total health records: ${records.length}`
                : `จำนวนบันทึกสุขภาพทั้งหมด: ${records.length} รายการ`}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
