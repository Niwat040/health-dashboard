import { Menu } from "lucide-react";

import { ThemeSwitch } from "./ui";

import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { focusRing } from "../design/designTokens";

export default function Navbar({ onMenuClick }) {
  const { darkMode } = useTheme();
  const { language, changeLanguage, t } = useLanguage();





  return (


    <nav
      className={`
    h-16
    border-b
    shadow-sm
    flex
    items-center
    justify-between
    px-4
    md:px-6
    transition-colors

    ${darkMode
          ? "bg-[#121C18]/95 border-[#A8E6CF]/[0.08] text-[#F1F5F2] backdrop-blur-md"
          : "bg-white border-slate-200 text-zinc-900"
        }
  `}
    >


      {/* Left Section */}

      <div className="flex items-center gap-4">

        <button

          onClick={onMenuClick}

          className={`
      md:hidden
      p-2
      rounded-lg
      transition

      ${darkMode
              ?
              "hover:bg-zinc-700"
              :
              "hover:bg-slate-100"
            }

    `}

        >
          <Menu size={26} />
        </button>



        <div className="flex items-center gap-2">

          <div className="
      bg-blue-100
      text-blue-600
      p-2
      rounded-xl
    ">

            🏥

          </div>


          <h1 className="
      text-lg
      md:text-xl
      font-bold
      text-blue-600
    ">

            Personal Health Dashboard

          </h1>

        </div>

      </div>







      {/* Right Section */}


      <div className="
        flex
        items-center
        gap-4
      ">



        {/* Language Switcher (TH / EN) */}

        <div
          className={`flex overflow-hidden rounded-xl border ${
            darkMode ? "border-zinc-700" : "border-slate-200"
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

        {/* Theme Switch */}

        <ThemeSwitch size="sm" ariaLabel={t("auth.switchTheme")} />

      </div>



    </nav>


  );

}