import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Stethoscope,
  CalendarClock,
  FileText,
  AlertCircle,
  ArrowUpRight,
  ChevronRight
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import StatePanel from "../doctor/StatePanel";
import {
  getMyFollowUps,
  getMyRecommendations
} from "../../services/myClinicService";
import {
  border,
  radii,
  sectionTitle,
  surface,
  surfaceMuted,
  text
} from "../../design/designTokens";

function formatDateByLang(dateValue, isEn) {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(isEn ? "en-GB" : "th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export default function DoctorFollowUpSection() {
  const { darkMode } = useTheme();
  const { token } = useAuth();
  const { language } = useLanguage();
  const isEn = language === "en";

  const [recommendations, setRecommendations] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadClinicData = async () => {
      if (!token) {
        setRecommendations([]);
        setFollowUps([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const [recRes, fuRes] = await Promise.all([
          getMyRecommendations("active"),
          getMyFollowUps("pending")
        ]);

        if (cancelled) return;

        const recList = Array.isArray(recRes?.recommendations)
          ? recRes.recommendations
          : Array.isArray(recRes)
            ? recRes
            : [];
        const fuList = Array.isArray(fuRes?.followUps)
          ? fuRes.followUps
          : Array.isArray(fuRes)
            ? fuRes
            : [];

        setRecommendations(recList);
        setFollowUps(fuList);
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load doctor recommendations/follow-ups:", err);
          setError(
            err.response?.data?.message ||
              "ไม่สามารถโหลดข้อมูลคำแนะนำและการติดตามผลจากแพทย์ได้"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadClinicData();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const assignedDoctorName =
    followUps.find((f) => f.doctor?.name)?.doctor?.name ||
    recommendations.find((r) => r.doctor?.name)?.doctor?.name ||
    null;

  return (
    <section
      aria-label={isEn ? "Doctor & Follow-up" : "แพทย์และการติดตามผล"}
      className={`flex h-full flex-col border p-5 sm:p-6 ${radii.card} ${surface(
        darkMode
      )}`}
    >
      {/* Top Header with circular ↗ button */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className={sectionTitle(darkMode)}>
            {isEn ? "Doctor & Follow-up" : "แพทย์และการติดตามผล"}
          </h2>
          <p className={`mt-0.5 text-xs truncate ${text.muted(darkMode)}`}>
            {assignedDoctorName
              ? isEn
                ? `Doctor: ${assignedDoctorName}`
                : `แพทย์ผู้ดูแล: ${assignedDoctorName}`
              : isEn
                ? "Care team updates (Read-only)"
                : "อัปเดตจากแพทย์ผู้ดูแล (อ่านอย่างเดียว)"}
          </p>
        </div>

        <Link
          to="/follow-ups"
          aria-label={isEn ? "View all follow-ups" : "ดูรายการติดตามผลทั้งหมด"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            darkMode
              ? "bg-[#1A2722] text-[#A8E6CF] hover:bg-[#23352E]"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="mt-5">
          <StatePanel
            variant="loading"
            message={isEn ? "Loading follow-up data..." : "กำลังโหลดข้อมูลการติดตามผล..."}
          />
        </div>
      ) : error ? (
        <div className="mt-5 flex items-center gap-2 text-sm text-red-500">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="mt-5 flex-1 space-y-5">
          {/* Pending Follow-ups (Soft Pill rows) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase tracking-wider ${text.muted(darkMode)}`}>
                {isEn ? `Follow-ups (${followUps.length})` : `นัดติดตามผล (${followUps.length})`}
              </span>
              <Link
                to="/follow-ups"
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {isEn ? "All" : "ทั้งหมด"}
              </Link>
            </div>

            {followUps.length === 0 ? (
              <div
                className={`rounded-2xl border p-4 text-center ${border(
                  darkMode
                )} ${surfaceMuted(darkMode)}`}
              >
                <p className={`text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "No pending follow-ups" : "ยังไม่มีรายการติดตามผล"}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {followUps.slice(0, 4).map((fu) => (
                  <Link
                    key={fu._id}
                    to="/follow-ups"
                    className={`flex items-center gap-3 rounded-2xl p-3 transition-colors ${
                      darkMode
                        ? "bg-[#1A2722] hover:bg-[#22332C]"
                        : "bg-slate-50 hover:bg-slate-100/90"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-xs ${
                        darkMode
                          ? "bg-[#121C18] text-[#F3E59A]"
                          : "bg-white text-amber-600"
                      }`}
                    >
                      <CalendarClock size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${text.primary(darkMode)}`}>
                        {fu.note || (isEn ? "Scheduled Follow-up" : "รายการติดตามอาการ")}
                      </p>
                      <p className={`text-xs ${text.muted(darkMode)}`}>
                        {formatDateByLang(fu.dueDate, isEn)}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      className={`shrink-0 ${text.muted(darkMode)}`}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Doctor Recommendations (Soft Pill rows) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase tracking-wider ${text.muted(darkMode)}`}>
                {isEn
                  ? `Recommendations (${recommendations.length})`
                  : `คำแนะนำแพทย์ (${recommendations.length})`}
              </span>
              <Link
                to="/recommendations"
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {isEn ? "All" : "ทั้งหมด"}
              </Link>
            </div>

            {recommendations.length === 0 ? (
              <div
                className={`rounded-2xl border p-4 text-center ${border(
                  darkMode
                )} ${surfaceMuted(darkMode)}`}
              >
                <p className={`text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "No recommendations yet" : "ยังไม่มีคำแนะนำจากแพทย์"}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {recommendations.slice(0, 4).map((rec) => (
                  <Link
                    key={rec._id}
                    to="/recommendations"
                    className={`flex items-center gap-3 rounded-2xl p-3 transition-colors ${
                      darkMode
                        ? "bg-[#1A2722] hover:bg-[#22332C]"
                        : "bg-slate-50 hover:bg-slate-100/90"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-xs ${
                        darkMode
                          ? "bg-[#121C18] text-[#E2B8F5]"
                          : "bg-white text-blue-600"
                      }`}
                    >
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${text.primary(darkMode)}`}>
                        {rec.title}
                      </p>
                      <p className={`truncate text-xs ${text.muted(darkMode)}`}>
                        {rec.doctor?.name
                          ? `${rec.doctor.name} · ${formatDateByLang(rec.createdAt, isEn)}`
                          : formatDateByLang(rec.createdAt, isEn)}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      className={`shrink-0 ${text.muted(darkMode)}`}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtle footer badge */}
      <div className={`mt-4 flex items-center gap-1.5 pt-2 text-[11px] ${text.muted(darkMode)}`}>
        <Stethoscope size={13} aria-hidden="true" />
        <span>
          {isEn
            ? "Synced with your assigned care team"
            : "เชื่อมต่อข้อมูลจริงจากแพทย์ผู้ดูแล"}
        </span>
      </div>
    </section>
  );
}
