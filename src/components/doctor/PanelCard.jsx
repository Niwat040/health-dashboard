import { useTheme } from "../../context/ThemeContext";
import { accent, panel, text } from "../../design/designTokens";

// การ์ด panel หลักของเนื้อหา (หัวข้อ + ลิงก์/ปุ่มมุมขวา + เนื้อหา)
export default function PanelCard({
  title,
  subtitle = "",
  icon = null,
  action = null,
  children,
  className = "",
  headingId
}) {
  const { darkMode } = useTheme();

  return (
    <section className={`${panel(darkMode)} ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-2 p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-2">
          {icon && (
            <span
              aria-hidden="true"
              className={`mt-0.5 ${accent.text(darkMode)}`}
            >
              {icon}
            </span>
          )}

          <div className="min-w-0">
            <h2
              id={headingId}
              className={`text-base font-bold ${text.primary(darkMode)}`}
            >
              {title}
            </h2>

            {subtitle && (
              <p className={`mt-0.5 text-xs ${text.muted(darkMode)}`}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="flex-1 px-4 pb-4 sm:px-5 sm:pb-5">{children}</div>
    </section>
  );
}
