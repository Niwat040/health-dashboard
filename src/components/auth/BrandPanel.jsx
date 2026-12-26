import {
  Activity,
  CalendarCheck,
  HeartPulse,
  ShieldCheck
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import HealthcareIllustration from "./HealthcareIllustration";

// ฝั่งซ้ายของหน้า Login/Register: แบรนด์ + จุดเด่น + ภาพประกอบ
export default function BrandPanel() {
  const { darkMode } = useTheme();
  const { t, language } = useLanguage();
  const isEn = language === "en";

  const features = [
    {
      icon: Activity,
      title: t("auth.featureRecords"),
      description: t("auth.featureRecordsDescription")
    },
    {
      icon: CalendarCheck,
      title: isEn ? "Mental Health & Follow-up" : "สุขภาพจิตและการติดตามผล",
      description: isEn
        ? "Track PHQ-9, ST-5, 7-color health status, and doctor follow-ups"
        : "ประเมิน PHQ-9, ST-5, ปิงปอง 7 สี และรับคำแนะนำจากแพทย์ผู้ดูแล"
    },
    {
      icon: ShieldCheck,
      title: t("auth.featureSecure"),
      description: t("auth.featureSecureDescription")
    }
  ];

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-10 xl:p-14 ${
        darkMode
          ? "bg-gradient-to-br from-[#0b1220] via-[#111a2e] to-[#0b1a33]"
          : "bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#DBEAFE]"
      }`}
    >
      {/* วงกลมตกแต่งพื้นหลัง */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full ${
          darkMode ? "bg-blue-500/10" : "bg-blue-300/30"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full ${
          darkMode ? "bg-indigo-500/10" : "bg-white/60"
        }`}
      />

      <div className="relative">
        {/* แบรนด์เดิมของโปรเจกต์ (เหมือน Navbar) */}
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-xl"
          >
            🏥
          </span>

          <span>
            <span
              className={`block text-base font-bold leading-tight ${
                darkMode ? "text-white" : "text-blue-700"
              }`}
            >
              {t("auth.brandName")}
            </span>
            <span
              className={`block text-xs ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {t("auth.brandTagline")}
            </span>
          </span>
        </div>

        <h2
          className={`mt-10 max-w-sm text-3xl font-bold leading-snug tracking-tight xl:text-4xl ${
            darkMode ? "text-white" : "text-[#0F172A]"
          }`}
        >
          {t("auth.headline")}
        </h2>

        <p
          className={`mt-4 max-w-sm text-sm leading-relaxed ${
            darkMode ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {isEn
            ? "Track physical & mental health, 7-color status, and doctor recommendations securely in one place."
            : "ติดตามสุขภาพกาย สุขภาพจิต สถานะปิงปอง 7 สี และคำแนะนำจากแพทย์ผู้ดูแลทั้งหมดในที่เดียว"}
        </p>
      </div>

      <div className="relative my-8 flex justify-center">
        <HealthcareIllustration className="h-auto w-full max-w-[360px] drop-shadow-sm" />
      </div>

      <ul className="relative space-y-4">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <li key={feature.title} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  darkMode
                    ? "bg-white/10 text-blue-300"
                    : "bg-white text-blue-600 shadow-sm"
                }`}
              >
                <Icon size={17} />
              </span>

              <span className="min-w-0">
                <span
                  className={`block text-sm font-semibold ${
                    darkMode ? "text-white" : "text-slate-800"
                  }`}
                >
                  {feature.title}
                </span>
                <span
                  className={`block text-xs leading-relaxed ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {feature.description}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="relative mt-8 flex items-center gap-2">
        <HeartPulse
          size={16}
          aria-hidden="true"
          className={darkMode ? "text-blue-400" : "text-blue-600"}
        />
        <span
          className={`text-xs ${
            darkMode ? "text-slate-500" : "text-slate-500"
          }`}
        >
          {t("auth.brandName")}
        </span>
      </div>
    </div>
  );
}
