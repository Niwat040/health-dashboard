import { useEffect, useState } from "react";
import { CalendarClock, AlertCircle, Lock } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import StatePanel from "../components/doctor/StatePanel";
import { getMyFollowUps } from "../services/myClinicService";
import {
  border,
  container,
  focusRing,
  iconTile,
  radii,
  sectionTitle,
  surface,
  surfaceMuted,
  tab,
  text
} from "../design/designTokens";

const STATUS_FILTERS = [
  { id: "pending", labelTh: "รอดำเนินการ", labelEn: "Pending" },
  { id: "completed", labelTh: "เสร็จสิ้นแล้ว", labelEn: "Completed" },
  { id: "cancelled", labelTh: "ยกเลิก", labelEn: "Cancelled" },
  { id: "all", labelTh: "ทั้งหมด", labelEn: "All" }
];

const STATUS_BADGE = {
  pending: {
    labelTh: "รอดำเนินการ",
    labelEn: "Pending",
    light: "bg-amber-100 text-amber-800",
    dark: "bg-amber-500/15 text-amber-300"
  },
  completed: {
    labelTh: "เสร็จสิ้นแล้ว",
    labelEn: "Completed",
    light: "bg-emerald-100 text-emerald-800",
    dark: "bg-emerald-500/15 text-emerald-300"
  },
  cancelled: {
    labelTh: "ยกเลิก",
    labelEn: "Cancelled",
    light: "bg-slate-200 text-slate-600",
    dark: "bg-zinc-800 text-zinc-400"
  }
};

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

export default function MyFollowUps() {
  const { darkMode } = useTheme();
  const { token } = useAuth();
  const { language } = useLanguage();
  const isEn = language === "en";

  const [statusFilter, setStatusFilter] = useState("pending");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!token) {
        setItems([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await getMyFollowUps(statusFilter);
        if (cancelled) return;

        const list = Array.isArray(res?.followUps)
          ? res.followUps
          : Array.isArray(res)
            ? res
            : [];
        setItems(list);
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load follow-ups:", err);
          setError(
            err.response?.data?.message ||
              "ไม่สามารถโหลดรายการติดตามผลจากแพทย์ได้"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [token, statusFilter]);

  return (
    <div className={`${container} space-y-6`}>
      <header
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className={iconTile(darkMode, "h-11 w-11")} aria-hidden="true">
              <CalendarClock size={22} />
            </div>
            <div>
              <h1 className={`text-xl sm:text-2xl font-bold ${text.primary(darkMode)}`}>
                {isEn ? "Follow-ups" : "รายการติดตามผล (Follow-ups)"}
              </h1>
              <p className={`text-xs sm:text-sm ${text.muted(darkMode)}`}>
                {isEn
                  ? "Follow-up schedules set by your doctor (Read-only)"
                  : "รายการติดตามอาการที่แพทย์ผู้ดูแลกำหนดให้คุณ (อ่านอย่างเดียว)"}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 self-start sm:self-center rounded-full border px-3 py-1 text-xs font-medium ${border(
              darkMode
            )} ${text.muted(darkMode)}`}
          >
            <Lock size={12} aria-hidden="true" />
            <span>{isEn ? "Read-only" : "อ่านอย่างเดียว (Read-only)"}</span>
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="tablist">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition ${focusRing(
                darkMode
              )} ${statusFilter === f.id ? tab.active : tab.inactive(darkMode)}`}
            >
              {isEn ? f.labelEn : f.labelTh}
            </button>
          ))}
        </div>
      </header>

      <section
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <h2 className={`${sectionTitle(darkMode)} mb-4`}>
          {isEn ? `Follow-ups (${items.length})` : `รายการติดตามผล (${items.length})`}
        </h2>

        {loading ? (
          <StatePanel
            variant="loading"
            message={isEn ? "Loading follow-ups..." : "กำลังโหลดรายการติดตามผล..."}
          />
        ) : error ? (
          <div className="flex items-center gap-2 text-sm text-red-500">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : items.length === 0 ? (
          <div
            className={`rounded-xl border p-8 text-center ${border(darkMode)} ${surfaceMuted(
              darkMode
            )}`}
          >
            <p className={`text-sm font-medium ${text.primary(darkMode)}`}>
              {isEn ? "No follow-ups in this category" : "ยังไม่มีรายการติดตามผลในหมวดนี้"}
            </p>
            <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
              {isEn
                ? "Follow-up items scheduled by your doctor will appear here automatically."
                : "เมื่อแพทย์ผู้ดูแลกำหนดวันติดตามผล รายการจะแสดงที่นี่โดยอัตโนมัติ"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((fu) => {
              const badge = STATUS_BADGE[fu.status] || STATUS_BADGE.pending;
              return (
                <article
                  key={fu._id}
                  className={`rounded-xl border p-4 sm:p-5 space-y-2 ${border(
                    darkMode
                  )} ${surfaceMuted(darkMode)}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className={`text-base font-semibold ${text.primary(darkMode)}`}>
                      {isEn ? "Due:" : "กำหนดติดตาม:"} {formatDateByLang(fu.dueDate, isEn)}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        darkMode ? badge.dark : badge.light
                      }`}
                    >
                      {isEn ? badge.labelEn : badge.labelTh}
                    </span>
                  </div>

                  {fu.note && (
                    <p className={`text-sm leading-relaxed ${text.muted(darkMode)}`}>
                      {fu.note}
                    </p>
                  )}

                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 pt-1 text-xs ${text.muted(
                      darkMode
                    )}`}
                  >
                    <span>
                      {fu.doctor?.name
                        ? isEn
                          ? `By doctor: ${fu.doctor.name}`
                          : `โดยแพทย์: ${fu.doctor.name}`
                        : isEn
                          ? "Scheduled by doctor"
                          : "ติดตามผลโดยแพทย์"}
                    </span>
                    {fu.completedAt && (
                      <span>
                        {isEn ? "Completed:" : "เสร็จสิ้นเมื่อ:"}{" "}
                        {formatDateByLang(fu.completedAt, isEn)}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
