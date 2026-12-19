import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { container, field, topbar } from "../../design/designTokens";

// แถบบนเฉพาะพื้นที่แพทย์
// ค้นหาทำงานกับรายชื่อที่โหลดได้จริง (ส่งคำค้นไปกรองที่หน้า /doctor/patients)
// ไม่แสดงชิปโปรไฟล์ด้านขวาตามคำสั่งเจ้าของ (เข้าดูโปรไฟล์ได้ทางเมนู Sidebar)
export default function Topbar() {
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const keyword = query.trim();

    navigate(
      keyword
        ? `/doctor/patients?q=${encodeURIComponent(keyword)}`
        : "/doctor/patients"
    );
  };

  return (
    <div className={topbar(darkMode)}>
      <div className={`${container} flex items-center gap-2 py-2.5 sm:gap-4`}>
        <form
          onSubmit={handleSubmit}
          role="search"
          className="relative min-w-0 flex-1 sm:max-w-sm"
        >
          <Search
            size={16}
            aria-hidden="true"
            className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${
              darkMode ? "text-slate-500" : "text-slate-400"
            }`}
          />

          <label htmlFor="doctor-search" className="sr-only">
            {t("doctorDashboard.searchLabel")}
          </label>

          <input
            id="doctor-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("doctorDashboard.searchPlaceholder")}
            className={`${field(darkMode)} h-10 pl-10 pr-4`}
          />

          <button type="submit" className="sr-only">
            {t("doctorDashboard.searchButton")}
          </button>
        </form>
      </div>
    </div>
  );
}
