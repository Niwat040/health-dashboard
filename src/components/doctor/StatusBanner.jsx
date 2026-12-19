import { AlertCircle, CheckCircle2 } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { radii } from "../../design/designTokens";

const TONES = {
  success: {
    icon: CheckCircle2,
    base: (darkMode) =>
      darkMode
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-700"
  },
  error: {
    icon: AlertCircle,
    base: (darkMode) =>
      darkMode
        ? "border-red-500/30 bg-red-500/10 text-red-300"
        : "border-red-200 bg-red-50 text-red-700"
  }
};

export default function StatusBanner({ variant = "success", children }) {
  const { darkMode } = useTheme();

  const tone = TONES[variant] || TONES.success;
  const Icon = tone.icon;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 border px-3 py-2 text-sm ${radii.control} ${tone.base(
        darkMode
      )}`}
    >
      <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span className="min-w-0">{children}</span>
    </div>
  );
}
