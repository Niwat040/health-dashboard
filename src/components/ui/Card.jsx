import { useTheme } from "../../context/ThemeContext";

export default function Card({
  children,
  className = ""
}) {

  const { darkMode } = useTheme();

  return (
    <div
      className={`
        rounded-2xl
        shadow
        p-6
        transition-colors

        ${
          darkMode
          ?
          "bg-[#18181b] text-white border border-zinc-700"
          :
          "bg-white text-zinc-900 border border-slate-200"
        }

        ${className}
      `}
    >
      {children}
    </div>
  );
}