import { useTheme } from "../../context/ThemeContext";

export default function Loading() {

  const { darkMode } = useTheme();

  return (
    <div
      className={`
        text-center
        py-6
        ${
          darkMode
            ? "text-slate-400"
            : "text-gray-500"
        }
      `}
    >
      Loading...
    </div>
  );
}