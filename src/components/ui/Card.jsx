import { useTheme } from "../../context/ThemeContext";
import { radii, surface } from "../../design/designTokens";

export default function Card({ children, className = "" }) {
  const { darkMode } = useTheme();

  return (
    <div
      className={`border p-6 transition-colors ${radii.card} ${surface(
        darkMode
      )} ${className}`}
    >
      {children}
    </div>
  );
}
