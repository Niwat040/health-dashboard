import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from "react";

import th from "../locales/th";
import en from "../locales/en";

const LanguageContext = createContext(null);

const translations = {
  th,
  en
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("language");

    return savedLanguage === "th" || savedLanguage === "en"
      ? savedLanguage
      : "th";
  });

  useEffect(() => {
    localStorage.setItem("language", language);
    document.documentElement.lang = language;
  }, [language]);

  const changeLanguage = useCallback((newLanguage) => {
    if (newLanguage === "th" || newLanguage === "en") {
      setLanguage(newLanguage);
    }
  }, []);

  const t = useCallback((key) => {
    const keys = key.split(".");

    let value = translations[language];

    for (const part of keys) {
      value = value?.[part];
    }

    if (typeof value === "string") {
      return value;
    }

    let fallback = translations.en;

    for (const part of keys) {
      fallback = fallback?.[part];
    }

    return typeof fallback === "string" ? fallback : key;
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage must be used within LanguageProvider"
    );
  }

  return context;
}