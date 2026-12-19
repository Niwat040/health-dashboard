import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  border,
  focusRing,
  iconTile,
  layout,
  text
} from "../../design/designTokens";

// Header กลางของทุกหน้าในพื้นที่แพทย์
export default function DoctorPageHeader({
  eyebrow,
  title,
  subtitle,
  icon,
  meta = null,
  actions = null,
  backTo = "",
  backLabel = "ย้อนกลับ"
}) {
  const { darkMode } = useTheme();

  return (
    <div className="space-y-3">
      {backTo && (
        <Link
          to={backTo}
          className={`inline-flex items-center gap-1.5 rounded-lg text-sm font-medium transition-colors ${accent.text(
            darkMode
          )} hover:underline ${focusRing(darkMode)}`}
        >
          <ArrowLeft size={15} />
          {backLabel}
        </Link>
      )}

      <div
        className={`rounded-2xl border p-4 sm:p-5 ${
          darkMode
            ? "border-zinc-700/80 bg-gradient-to-br from-zinc-900 to-[#18181b]"
            : "border-slate-200 bg-gradient-to-br from-white to-slate-50"
        }`}
      >
        <div className={layout.headerRow}>
          <div className="flex min-w-0 items-start gap-3">
            {icon && <div className={iconTile(darkMode)}>{icon}</div>}

            <div className="min-w-0">
              {eyebrow && (
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    darkMode ? "text-slate-500" : "text-slate-400"
                  }`}
                >
                  {eyebrow}
                </p>
              )}

              <h1
                className={`truncate text-xl font-bold leading-tight sm:text-2xl ${text.primary(
                  darkMode
                )}`}
                title={typeof title === "string" ? title : undefined}
              >
                {title}
              </h1>

              {subtitle && (
                <p className={`mt-1 text-sm ${text.muted(darkMode)}`}>
                  {subtitle}
                </p>
              )}

              {meta && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {meta}
                </div>
              )}
            </div>
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {actions}
            </div>
          )}
        </div>

        <div
          className={`mt-4 flex items-center gap-2 border-t pt-3 text-xs ${
            border(darkMode)
          } ${text.subtle(darkMode)}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${accent.solid}`} />
          ข้อมูลนี้แสดงเฉพาะผู้ป่วยที่คุณได้รับมอบหมาย
          และสิทธิ์ถูกตรวจสอบที่เซิร์ฟเวอร์ทุกคำขอ
        </div>
      </div>
    </div>
  );
}
