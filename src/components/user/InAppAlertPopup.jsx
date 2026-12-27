import { useNavigate } from "react-router-dom";
import {
  BellRing,
  Brain,
  Clock,
  HeartPulse,
  Stethoscope,
  X,
  ArrowRight
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { useInAppAlert } from "../../context/InAppAlertContext";
import { focusRing } from "../../design/designTokens";

function getAlertIcon(type, darkMode) {
  const color = darkMode ? "#A8E6CF" : "#2563EB";
  if (type === "mental") return <Brain size={20} color={darkMode ? "#E2B8F5" : "#8B5CF6"} />;
  if (type === "doctor") return <Stethoscope size={20} color={darkMode ? "#F3E59A" : "#2563EB"} />;
  if (type === "physical") return <HeartPulse size={20} color={color} />;
  return <BellRing size={20} color={color} />;
}

export default function InAppAlertPopup() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";
  const alertCtx = useInAppAlert();

  if (!alertCtx || !alertCtx.activeAlert) return null;

  const { activeAlert, pendingCount, dismissAlert, snoozeAlert } = alertCtx;

  const handleAction = () => {
    const target = activeAlert.actionPath;
    dismissAlert(activeAlert.id);
    if (target) navigate(target);
  };

  return (
    <div
      role="alertdialog"
      aria-live="polite"
      aria-label={isEn ? activeAlert.titleEn : activeAlert.titleTh}
      className="fixed bottom-4 left-4 right-4 z-50 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[390px] transition-all duration-300 ease-out"
    >
      <div
        className={`rounded-3xl border p-5 shadow-2xl backdrop-blur-md transition-all ${
          darkMode
            ? "border-[#A8E6CF]/25 bg-[#121C18]/95 text-[#F1F5F2] shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
            : "border-slate-200 bg-white/95 text-slate-900 shadow-[0_16px_40px_rgba(15,23,42,0.14)]"
        }`}
      >
        {/* Top Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                darkMode
                  ? "bg-[#1A2722] ring-1 ring-[#A8E6CF]/20"
                  : "bg-blue-50 ring-1 ring-blue-100"
              }`}
              aria-hidden="true"
            >
              {getAlertIcon(activeAlert.type, darkMode)}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    darkMode ? "text-[#A8E6CF]" : "text-blue-600"
                  }`}
                >
                  {isEn ? "Health Alert" : "แจ้งเตือนสุขภาพ"}
                </span>
                {pendingCount > 1 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      darkMode
                        ? "bg-[#1A2722] text-[#F3E59A]"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    +{pendingCount - 1}
                  </span>
                )}
              </div>

              <h3 className="mt-0.5 text-sm font-bold leading-snug">
                {isEn ? activeAlert.titleEn : activeAlert.titleTh}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dismissAlert(activeAlert.id)}
            aria-label={isEn ? "Dismiss alert" : "ปิดการแจ้งเตือน"}
            className={`rounded-full p-1.5 transition-colors ${focusRing(darkMode)} ${
              darkMode
                ? "text-[#8FA39A] hover:bg-[#1A2722] hover:text-[#F1F5F2]"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            }`}
          >
            <X size={16} />
          </button>
        </div>

        {/* Message */}
        <p
          className={`mt-2.5 text-xs leading-relaxed ${
            darkMode ? "text-[#A7B9B1]" : "text-slate-600"
          }`}
        >
          {isEn ? activeAlert.messageEn : activeAlert.messageTh}
        </p>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => snoozeAlert(activeAlert.id, 15)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${focusRing(
              darkMode
            )} ${
              darkMode
                ? "border-[#A8E6CF]/15 bg-[#1A2722] text-[#D8E5DF] hover:bg-[#23352E]"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Clock size={13} aria-hidden="true" />
            <span>{isEn ? "Snooze 15m" : "เลื่อน 15 นาที"}</span>
          </button>

          <button
            type="button"
            onClick={handleAction}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${focusRing(
              darkMode
            )} ${
              darkMode
                ? "bg-[#F3E59A] text-[#0A110E] hover:bg-[#efe085]"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            <span>
              {isEn ? activeAlert.actionLabelEn : activeAlert.actionLabelTh}
            </span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
