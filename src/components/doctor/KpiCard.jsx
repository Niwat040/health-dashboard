import { useTheme } from "../../context/ThemeContext";
import {
  iconTile,
  kpiValue,
  radii,
  surface,
  text
} from "../../design/designTokens";

// การ์ดสรุปตัวเลข (KPI) ของแดชบอร์ดแพทย์
// value = null หมายถึง "โหลดไม่สำเร็จ" — ห้ามแทนด้วย 0
export default function KpiCard({
  icon,
  label,
  value,
  hint,
  state = "ready",
  note = ""
}) {
  const { darkMode } = useTheme();

  const isLoading = state === "loading";
  const isError = state === "error";

  const shownValue = isLoading ? "…" : isError || value === null ? "—" : value;

  return (
    <div className={`border p-4 ${radii.card} ${surface(darkMode)}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
            {label}
          </p>

          <p
            className={`mt-2 ${kpiValue} ${text.primary(darkMode)}`}
            aria-live="polite"
          >
            {shownValue}
          </p>
        </div>

        <div className={iconTile(darkMode, "h-10 w-10")}>{icon}</div>
      </div>

      <p className={`mt-3 text-xs leading-relaxed ${text.subtle(darkMode)}`}>
        {isError ? "โหลดข้อมูลไม่สำเร็จ — ไม่นับเป็น 0" : hint}
      </p>

      {note && (
        <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>{note}</p>
      )}
    </div>
  );
}
