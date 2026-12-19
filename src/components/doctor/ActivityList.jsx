import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { border, focusRing, rowHover, text } from "../../design/designTokens";

// รายการแบบแถว ใช้กับ Recent Assessments / Pending Follow-ups / Activities
// ใช้เฉพาะข้อมูลที่มีใน API จริง: ชื่อผู้ป่วย, ข้อความที่บันทึก, วันที่, สถานะ
export default function ActivityList({ items, ariaLabel }) {
  const { darkMode } = useTheme();

  return (
    <ul aria-label={ariaLabel}>
      {items.map((item) => (
        <li
          key={item.id}
          className={`border-t first:border-t-0 ${border(darkMode)}`}
        >
          <Link
            to={item.to}
            className={`flex items-start gap-3 rounded-xl px-2 py-3 transition-colors ${rowHover(
              darkMode
            )} ${focusRing(darkMode)}`}
          >
            <div className="min-w-0 flex-1">
              <p
                className={`truncate text-sm font-semibold ${text.primary(
                  darkMode
                )}`}
                title={item.title}
              >
                {item.title}
              </p>

              {item.description && (
                <p
                  className={`mt-0.5 truncate text-xs ${text.muted(darkMode)}`}
                >
                  {item.description}
                </p>
              )}

              <div
                className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${text.subtle(
                  darkMode
                )}`}
              >
                {item.meta && <span>{item.meta}</span>}

                {item.badge && (
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 font-medium ${item.badge.tone(
                      darkMode
                    )}`}
                  >
                    {item.badge.label}
                  </span>
                )}
              </div>
            </div>

            <ChevronRight
              size={16}
              aria-hidden="true"
              className={`mt-0.5 shrink-0 ${
                darkMode ? "text-slate-500" : "text-slate-400"
              }`}
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
