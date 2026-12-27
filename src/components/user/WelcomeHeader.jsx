import { Link } from "react-router-dom";
import { CalendarDays, PlusCircle } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { accent, focusRing, radii, surface, text } from "../../design/designTokens";

function formatToday(isEn) {
  return new Date().toLocaleDateString(isEn ? "en-GB" : "th-TH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

export default function WelcomeHeader() {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const { language } = useLanguage();
  const isEn = language === "en";

  const displayName = user?.name?.trim() || (isEn ? "User" : "ผู้ใช้งาน");
  const todayLabel = formatToday(isEn);

  return (
    <header
      className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium">
            <CalendarDays
              size={14}
              className={accent.text(darkMode)}
              aria-hidden="true"
            />
            <span className={text.muted(darkMode)}>{todayLabel}</span>
          </div>

          <h1
            className={`text-2xl sm:text-3xl font-bold tracking-tight truncate ${text.primary(
              darkMode
            )}`}
          >
            {isEn ? `Welcome, ${displayName}` : `สวัสดี, ${displayName}`}
          </h1>

          <p className={`text-sm ${text.muted(darkMode)}`}>
            {isEn
              ? "Track your physical health, mental well-being, and doctor recommendations in one place."
              : "ติดตามภาพรวมสุขภาพกาย สุขภาพจิต และคำแนะนำการดูแลสุขภาพของคุณได้ในที่เดียว"}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            to="/records"
            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-sm transition ${
              darkMode
                ? "bg-[#F3E59A] text-[#0A110E] hover:bg-[#efe085]"
                : "bg-blue-600 text-white hover:bg-blue-700"
            } ${focusRing(darkMode)}`}
          >
            <PlusCircle size={18} aria-hidden="true" />
            <span>{isEn ? "Add Health Record" : "บันทึกข้อมูลสุขภาพ"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
