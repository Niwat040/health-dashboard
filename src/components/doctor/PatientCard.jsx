import { Link } from "react-router-dom";
import { CalendarClock, ChevronRight, UserRound } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import {
  accent,
  focusRing,
  radii,
  rowHover,
  surface,
  text
} from "../../design/designTokens";
import { formatThaiDate } from "../../utils/formatDate";

// แสดงเฉพาะข้อมูลที่ API ส่งมาให้แพทย์จริง: ชื่อและวันที่มอบหมาย
export default function PatientCard({ patient, className = "" }) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();

  const initial = String(patient?.name || "?").trim().charAt(0).toUpperCase();
  const assignedAt = formatThaiDate(patient?.assignedAt);

  return (
    <Link
      to={`/doctor/patients/${patient.patientId}`}
      aria-label={`${t("doctorDashboard.openPatient")} ${patient.name}`}
      className={`group flex items-center gap-3 border p-4 transition-colors ${radii.card} ${surface(
        darkMode
      )} ${rowHover(darkMode)} ${focusRing(darkMode)} ${className}`}
    >
      <div
        aria-hidden="true"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
          accent.softBg(darkMode)
        }`}
      >
        {initial || <UserRound size={18} />}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-semibold ${text.primary(darkMode)}`}
          title={patient.name}
        >
          {patient.name}
        </p>

        <p
          className={`mt-0.5 flex items-center gap-1.5 text-xs ${text.muted(
            darkMode
          )}`}
        >
          <CalendarClock size={13} />
          {t("doctorDashboard.assignedAt")} {assignedAt}
        </p>
      </div>

      <ChevronRight
        size={18}
        aria-hidden="true"
        className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
          darkMode ? "text-slate-500" : "text-slate-400"
        }`}
      />
    </Link>
  );
}
