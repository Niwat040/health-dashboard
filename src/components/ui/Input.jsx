import { useTheme } from "../../context/ThemeContext";

export default function Input({
  className = "",
  ...props
}) {
  const { darkMode } = useTheme();

  return (
    <input
      {...props}
      className={`
        w-full
        rounded-xl
        border
        px-4
        py-2
        outline-none
        focus:ring-2
        transition-colors
        ${
          darkMode
            ? "bg-zinc-900 text-white border-zinc-600 placeholder:text-slate-400 focus:ring-blue-500"
            : "bg-white text-zinc-900 border-slate-300 placeholder:text-slate-500 focus:ring-blue-500"
        }
        ${className}
      `}
    />
  );
}