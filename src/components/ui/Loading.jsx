/* From Uiverse.io by mrpumps31232 - https://uiverse.io/mrpumps31232/strange-dragonfly-94 */
/* MIT License, Copyright (c) mrpumps31232 */

import { useTheme } from "../../context/ThemeContext";
import "./Loading.css";

export default function Loading({
  size = "md",
  label = "Loading...",
  showLabel = true,
  className = ""
}) {
  const { darkMode } = useTheme();
  const sizeClass = size === "sm" ? "uiverse-loading-wave--sm" : "";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-2 py-4 ${
        darkMode ? "text-slate-400" : "text-gray-500"
      } ${className}`.trim()}
    >
      <div
        className={`uiverse-loading-wave ${sizeClass}`.trim()}
        aria-hidden="true"
      >
        <div className="uiverse-loading-wave__bar" />
        <div className="uiverse-loading-wave__bar" />
        <div className="uiverse-loading-wave__bar" />
        <div className="uiverse-loading-wave__bar" />
      </div>

      {showLabel && label && <span className="text-sm">{label}</span>}
    </div>
  );
}
