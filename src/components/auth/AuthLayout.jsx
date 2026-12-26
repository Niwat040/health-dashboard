import { ThemeSwitch } from "../ui";

import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { focusRing } from "../../design/designTokens";
import BrandPanel from "./BrandPanel";

// โครงหน้าร่วมของ Login และ Register
// Desktop/Tablet แนวนอน: แบรนด์ซ้าย + ฟอร์มขวา · มือถือ: เรียงเป็นแนวตั้ง
export default function AuthLayout({ children }) {
  const { darkMode } = useTheme();
  const { language, changeLanguage, t } = useLanguage();

  return (
    <div
      className={`min-h-screen w-full transition-colors ${
        darkMode ? "bg-[#0B1120] text-slate-100" : "bg-[#F4F6F8] text-[#0F172A]"
      }`}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col lg:flex-row">
        {/* ฝั่งแบรนด์ — ซ่อนบนจอเล็ก */}
        <aside className="hidden lg:flex lg:w-[46%] xl:w-1/2">
          <BrandPanel />
        </aside>

        {/* ฝั่งฟอร์ม */}
        <main className="flex w-full flex-1 flex-col px-4 py-5 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between gap-3">
            {/* แบรนด์ย่อสำหรับมือถือ */}
            <div className="flex items-center gap-2 lg:hidden">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-base"
              >
                🏥
              </span>
              <span
                className={`text-sm font-bold ${
                  darkMode ? "text-white" : "text-blue-700"
                }`}
              >
                {t("auth.brandName")}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* ปุ่มสลับภาษา ใช้ LanguageContext เดิม */}
              <div
                className={`flex overflow-hidden rounded-xl border ${
                  darkMode ? "border-white/[0.1]" : "border-slate-200"
                }`}
                role="group"
                aria-label={t("auth.switchLanguage")}
              >
                {[
                  { code: "th", label: "TH" },
                  { code: "en", label: "EN" }
                ].map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => changeLanguage(option.code)}
                    aria-pressed={language === option.code}
                    className={`h-8 w-9 text-xs font-semibold transition-colors ${focusRing(
                      darkMode
                    )} ${
                      language === option.code
                        ? "bg-blue-600 text-white"
                        : darkMode
                          ? "text-slate-300 hover:bg-zinc-800"
                          : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {/* ปุ่มสลับธีม ใช้ ThemeContext เดิม */}
              <ThemeSwitch
                size="sm"
                ariaLabel={t("auth.switchTheme")}
                title={t("auth.switchTheme")}
              />
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center py-8">
            <div className="w-full max-w-[440px]">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
