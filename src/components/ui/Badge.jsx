import { useTheme } from "../../context/ThemeContext";

export default function Badge({
  children,
  className = "",
}) {
  const { darkMode } = useTheme();

  const defaultStyle = darkMode
    ? "bg-zinc-700 text-zinc-100"
    : "bg-slate-100 text-slate-700";

  return (
    <span
      className={`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-sm
        font-medium
        transition-colors
        ${defaultStyle}
        ${className}
      `}
    >
      {children}
    </span>
  );
}