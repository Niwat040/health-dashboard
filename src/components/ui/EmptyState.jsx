import { useTheme } from "../../context/ThemeContext";

export default function EmptyState({
  message = "No data"
}) {

  const { darkMode } = useTheme();

  return (
    <div
      className={`
        text-center
        py-8
        ${
          darkMode
            ? "text-slate-400"
            : "text-gray-500"
        }
      `}
    >
      {message}
    </div>
  );
}