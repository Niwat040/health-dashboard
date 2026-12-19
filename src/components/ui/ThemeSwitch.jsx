/* From Uiverse.io by JkHuger - https://uiverse.io/JkHuger/old-falcon-20 */
/* MIT License, Copyright (c) JkHuger (JkHuger) */

import { useId } from "react";
import { useTheme } from "../../context/ThemeContext";
import "./ThemeSwitch.css";

const ICON_PARTS = Array.from({ length: 9 });

export default function ThemeSwitch({
  size = "sm",
  ariaLabel = "Toggle theme",
  title,
  className = ""
}) {
  const { darkMode, toggleTheme } = useTheme();
  const inputId = useId();
  const sizeClass =
    size === "lg"
      ? "uiverse-theme-switch--lg"
      : size === "md"
        ? "uiverse-theme-switch--md"
        : "uiverse-theme-switch--sm";

  return (
    <label
      htmlFor={inputId}
      title={title ?? ariaLabel}
      className={`uiverse-theme-switch ${sizeClass} ${className}`.trim()}
    >
      <span className="uiverse-theme-switch__toggle-wrap">
        <input
          id={inputId}
          className="uiverse-theme-switch__toggle"
          type="checkbox"
          role="switch"
          name="theme"
          value="dark"
          checked={darkMode}
          onChange={toggleTheme}
          aria-label={ariaLabel}
        />
        <span className="uiverse-theme-switch__icon" aria-hidden="true">
          {ICON_PARTS.map((_, index) => (
            <span key={index} className="uiverse-theme-switch__icon-part" />
          ))}
        </span>
      </span>
    </label>
  );
}
