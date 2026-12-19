import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { focusRing, text } from "../../design/designTokens";

// ช่องกรอกของหน้า Login/Register
// แยกจาก components/ui/Input.jsx เพราะต้องมีไอคอนนำหน้าและปุ่มแสดง/ซ่อนรหัสผ่าน
// (Input.jsx ใช้ร่วมหลายหน้า จึงไม่แก้)
export default function AuthField({
  id,
  label,
  type = "text",
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoComplete,
  required = true,
  hint,
  showLabel = "Show password",
  hideLabel = "Hide password"
}) {
  const { darkMode } = useTheme();

  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);

  const inputType = isPassword && visible ? "text" : type;

  const box = darkMode
    ? "border-zinc-600 bg-zinc-900 text-white placeholder:text-slate-500 hover:border-zinc-500"
    : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 hover:border-slate-400";

  return (
    <div>
      <label
        htmlFor={id}
        className={`block text-sm font-medium ${
          darkMode ? "text-slate-300" : "text-slate-700"
        }`}
      >
        {label}
      </label>

      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${
              darkMode ? "text-slate-500" : "text-slate-400"
            }`}
          />
        )}

        <input
          id={id}
          name={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`h-11 w-full rounded-xl border text-sm outline-none transition-colors focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 ${box} ${
            Icon ? "pl-10" : "pl-3.5"
          } ${isPassword ? "pr-11" : "pr-3.5"}`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-pressed={visible}
            aria-label={visible ? hideLabel : showLabel}
            title={visible ? hideLabel : showLabel}
            className={`absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg transition-colors ${focusRing(
              darkMode
            )} ${darkMode ? "hover:bg-zinc-800" : "hover:bg-slate-100"}`}
          >
            {visible ? (
              <EyeOff size={17} aria-hidden="true" />
            ) : (
              <Eye size={17} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {hint && (
        <p
          id={`${id}-hint`}
          className={`mt-1.5 text-xs ${text.muted(darkMode)}`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
