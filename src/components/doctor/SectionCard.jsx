import { useTheme } from "../../context/ThemeContext";
import {
  iconTile,
  radii,
  surface,
  text
} from "../../design/designTokens";

// เปลือกกลางของแต่ละส่วนในพื้นที่แพทย์ (การประเมิน / คำแนะนำ / การติดตาม)
export default function SectionCard({
  icon,
  title,
  subtitle,
  actions = null,
  children = null,
  className = ""
}) {
  const { darkMode } = useTheme();

  return (
    <section
      className={`border p-4 sm:p-5 ${radii.card} ${surface(
        darkMode
      )} ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {icon && <div className={iconTile(darkMode, "h-10 w-10")}>{icon}</div>}

          <div className="min-w-0">
            <h2
              className={`text-base font-bold leading-tight ${text.primary(
                darkMode
              )}`}
            >
              {title}
            </h2>

            {subtitle && (
              <p className={`mt-0.5 text-sm ${text.muted(darkMode)}`}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>

      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}
