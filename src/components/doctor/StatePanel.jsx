import {
  AlertCircle,
  Inbox,
  Info,
  Loader2,
  ShieldAlert
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { radii, surface, text } from "../../design/designTokens";
import Loading from "../ui/Loading";

const VARIANTS = {
  loading: {
    icon: Loader2,
    tone: (darkMode) => (darkMode ? "text-slate-300" : "text-slate-600"),
    spin: true
  },
  empty: {
    icon: Inbox,
    tone: (darkMode) => (darkMode ? "text-slate-500" : "text-slate-400")
  },
  error: {
    icon: AlertCircle,
    tone: () => "text-red-500"
  },
  forbidden: {
    icon: ShieldAlert,
    tone: () => "text-amber-500"
  },
  info: {
    icon: Info,
    tone: (darkMode) => (darkMode ? "text-blue-300" : "text-blue-600")
  }
};

// สถานะร่วมของการเรียก API: loading / empty / error / forbidden / info
export default function StatePanel({
  variant = "info",
  title,
  message,
  action = null,
  className = ""
}) {
  const { darkMode } = useTheme();

  const config = VARIANTS[variant] || VARIANTS.info;
  const Icon = config.icon;

  return (
    <div
      role={variant === "error" || variant === "forbidden" ? "alert" : "status"}
      aria-live={variant === "loading" ? "polite" : undefined}
      className={`flex flex-col items-center gap-2 border px-4 py-8 text-center ${radii.card} ${surface(
        darkMode
      )} ${className}`}
    >
      {variant === "loading" ? (
        <Loading size="sm" showLabel={false} className="py-1" />
      ) : (
        <Icon
          size={26}
          aria-hidden="true"
          className={`${config.tone(darkMode)} ${config.spin ? "animate-spin" : ""}`}
        />
      )}

      {title && (
        <p className={`text-sm font-semibold ${text.primary(darkMode)}`}>
          {title}
        </p>
      )}

      {message && (
        <p className={`max-w-prose text-sm ${text.muted(darkMode)}`}>
          {message}
        </p>
      )}

      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
