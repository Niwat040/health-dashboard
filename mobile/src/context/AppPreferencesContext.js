import { createContext, useContext, useMemo, useState } from "react";

const AppPreferencesContext = createContext(null);

const DARK_COLORS = {
  bg: "#0A110E",
  card: "#121C18",
  surface: "#1A2722",
  border: "rgba(168, 230, 207, 0.12)",
  text: "#F1F5F2",
  muted: "#8FA39A",
  mint: "#A8E6CF",
  yellow: "#F3E59A",
  lavender: "#E2B8F5",
  primaryBg: "#F3E59A",
  primaryText: "#0A110E",
  tabBarBg: "#101A16",
  tabActive: "#F3E59A",
  tabInactive: "#6E857B",
  danger: "#F87171",
  dangerBg: "rgba(248, 113, 113, 0.14)"
};

const LIGHT_COLORS = {
  bg: "#F4F6F8",
  card: "#FFFFFF",
  surface: "#F8FAFC",
  border: "#E2E8F0",
  text: "#0F172A",
  muted: "#64748B",
  mint: "#10B981",
  yellow: "#F59E0B",
  lavender: "#8B5CF6",
  primaryBg: "#2563EB",
  primaryText: "#FFFFFF",
  tabBarBg: "#FFFFFF",
  tabActive: "#2563EB",
  tabInactive: "#94A3B8",
  danger: "#EF4444",
  dangerBg: "#FEE2E2"
};

export function AppPreferencesProvider({ children }) {
  // ค่าเริ่มต้นเป็น Premium Dark Wellness ตามภาพ Reference (สลับเป็น Light Mode ได้ตลอด)
  const [darkMode, setDarkMode] = useState(true);
  const [language, setLanguage] = useState("th");

  const value = useMemo(
    () => ({
      darkMode,
      toggleTheme: () => setDarkMode((prev) => !prev),
      language,
      isEn: language === "en",
      setLanguage,
      toggleLanguage: () => setLanguage((prev) => (prev === "th" ? "en" : "th")),
      colors: darkMode ? DARK_COLORS : LIGHT_COLORS
    }),
    [darkMode, language]
  );

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  return useContext(AppPreferencesContext);
}
