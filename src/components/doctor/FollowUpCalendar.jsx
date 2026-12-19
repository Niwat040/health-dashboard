import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  UserRound
} from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  border,
  focusRing,
  surfaceMuted,
  text
} from "../../design/designTokens";
import { getDoctorFollowUpsByMonth } from "../../services/doctorService";
import Loading from "../ui/Loading";
import PanelCard from "./PanelCard";
import StatePanel from "./StatePanel";

const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_TH = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatFullDateKey(dateKey, language) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  if (Number.isNaN(dateObj.getTime())) return dateKey;
  return dateObj.toLocaleDateString(language === "th" ? "th-TH" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

const DOT_COLOR = {
  pending: "bg-amber-400",
  completed: "bg-emerald-500",
  cancelled: "bg-slate-400"
};

const BAR_COLOR = {
  pending: "bg-amber-400",
  completed: "bg-emerald-500",
  cancelled: "bg-slate-400"
};

// Section 06: ปฏิทินนัดติดตามผลรายเดือน ใช้ข้อมูลจริงจาก GET /api/doctor/follow-ups?month=YYYY-MM
export default function FollowUpCalendar({ reloadToken = 0 }) {
  const { darkMode } = useTheme();
  const { language, t } = useLanguage();

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    toDateKey(new Date())
  );
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const monthKey = toMonthKey(currentMonth);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getDoctorFollowUpsByMonth(monthKey);
        if (!cancelled) {
          setFollowUps(Array.isArray(res?.followUps) ? res.followUps : []);
        }
      } catch (err) {
        if (!cancelled) {
          setFollowUps([]);
          setError(
            err?.response?.data?.message ||
              t("doctorDashboard.loadFollowUpsErrorTitle")
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [monthKey, reloadToken, t]);

  const byDate = useMemo(() => {
    const map = new Map();
    for (const item of followUps) {
      const d = new Date(item.dueDate);
      if (Number.isNaN(d.getTime())) continue;
      const key = toDateKey(d);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return map;
  }, [followUps]);

  const calendarCells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDay; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(year, month, day);
      cells.push({
        day,
        key: toDateKey(dateObj),
        isWeekend: dateObj.getDay() === 0 || dateObj.getDay() === 6
      });
    }
    return cells;
  }, [currentMonth]);

  const todayKey = toDateKey(new Date());
  const selectedItems = byDate.get(selectedDateKey) || [];
  const weekdays = language === "th" ? WEEKDAYS_TH : WEEKDAYS_EN;

  const monthLabel = currentMonth.toLocaleDateString(
    language === "th" ? "th-TH" : "en-US",
    { month: "long", year: "numeric" }
  );

  const goPrevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const goNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const goToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateKey(toDateKey(now));
  };

  const statusTone = {
    pending: darkMode
      ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
      : "border-amber-200 bg-amber-50 text-amber-700",
    completed: darkMode
      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
      : "border-emerald-200 bg-emerald-50 text-emerald-700",
    cancelled: darkMode
      ? "border-zinc-600 bg-zinc-800 text-slate-300"
      : "border-slate-200 bg-slate-100 text-slate-600"
  };

  return (
    <PanelCard
      title={t("doctorDashboard.calendar.title")}
      subtitle={t("doctorDashboard.calendar.subtitle")}
      icon={<CalendarDays size={18} />}
      action={
        <div
          className={`inline-flex items-center rounded-xl border p-0.5 ${border(
            darkMode
          )} ${darkMode ? "bg-zinc-900" : "bg-slate-50"}`}
        >
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label={t("doctorDashboard.calendar.prevMonth")}
            className={`rounded-lg p-1.5 transition-colors ${focusRing(darkMode)} ${
              darkMode
                ? "text-slate-300 hover:bg-zinc-800"
                : "text-slate-600 hover:bg-white hover:shadow-xs"
            }`}
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={goToday}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${focusRing(
              darkMode
            )} ${
              darkMode
                ? "text-slate-200 hover:bg-zinc-800"
                : "text-slate-700 hover:bg-white hover:shadow-xs"
            }`}
          >
            {t("doctorDashboard.calendar.today")}
          </button>

          <button
            type="button"
            onClick={goNextMonth}
            aria-label={t("doctorDashboard.calendar.nextMonth")}
            className={`rounded-lg p-1.5 transition-colors ${focusRing(darkMode)} ${
              darkMode
                ? "text-slate-300 hover:bg-zinc-800"
                : "text-slate-600 hover:bg-white hover:shadow-xs"
            }`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      }
    >
      {error ? (
        <StatePanel variant="error" title={error} message="" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Monthly Calendar Grid */}
          <div className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className={`text-base font-bold ${text.primary(darkMode)}`}>
                {monthLabel}
              </h3>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${border(
                  darkMode
                )} ${surfaceMuted(darkMode)} ${text.muted(darkMode)}`}
              >
                <Clock size={12} aria-hidden="true" />
                {followUps.length} {t("doctorDashboard.workflow.totalFollowUps")}
              </span>
            </div>

            {/* Weekday Header */}
            <div className="mb-2 grid grid-cols-7 gap-1.5 text-center">
              {weekdays.map((dayName, idx) => (
                <div
                  key={dayName}
                  className={`py-1 text-xs font-semibold ${
                    idx === 0 || idx === 6
                      ? darkMode
                        ? "text-blue-400/80"
                        : "text-blue-600/80"
                      : text.muted(darkMode)
                  }`}
                >
                  {dayName}
                </div>
              ))}
            </div>

            {/* Day Tiles */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} className="h-12 sm:h-14" />;
                }

                const items = byDate.get(cell.key) || [];
                const isSelected = cell.key === selectedDateKey;
                const isToday = cell.key === todayKey;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDateKey(cell.key)}
                    className={`group relative flex h-12 flex-col items-center justify-center rounded-2xl border text-xs font-semibold transition-all sm:h-14 ${focusRing(
                      darkMode
                    )} ${
                      isSelected
                        ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                        : isToday
                          ? darkMode
                            ? "border-blue-500/60 bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30"
                            : "border-blue-400 bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                          : `${border(darkMode)} ${
                              cell.isWeekend
                                ? darkMode
                                  ? "bg-zinc-900/60 text-slate-300 hover:bg-zinc-800"
                                  : "bg-slate-50/80 text-slate-600 hover:bg-slate-100"
                                : darkMode
                                  ? "bg-zinc-900/20 text-slate-200 hover:bg-zinc-800"
                                  : "bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50/40"
                            }`
                    }`}
                  >
                    <span>{cell.day}</span>

                    {items.length > 0 && (
                      <div className="mt-1 flex items-center gap-0.5">
                        {items.slice(0, 3).map((item) => (
                          <span
                            key={item._id}
                            className={`h-1.5 w-1.5 rounded-full ${
                              isSelected
                                ? "bg-white"
                                : DOT_COLOR[item.status] || DOT_COLOR.pending
                            }`}
                          />
                        ))}
                        {items.length > 3 && (
                          <span
                            className={`text-[10px] leading-none font-bold ${
                              isSelected ? "text-white/90" : text.muted(darkMode)
                            }`}
                          >
                            +
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Status Legend */}
            <div className="mt-3 flex flex-wrap items-center gap-4 pt-1 text-xs">
              {["pending", "completed", "cancelled"].map((st) => (
                <div
                  key={st}
                  className={`flex items-center gap-1.5 ${text.muted(darkMode)}`}
                >
                  <span className={`h-2 w-2 rounded-full ${DOT_COLOR[st]}`} />
                  <span>{t(`doctorDashboard.status.${st}`)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Selected Date Agenda */}
          <div
            className={`flex flex-col rounded-2xl border p-4 lg:col-span-5 ${border(
              darkMode
            )} ${surfaceMuted(darkMode)}`}
          >
            <div
              className={`flex items-center justify-between gap-2 border-b pb-3 ${border(
                darkMode
              )}`}
            >
              <div>
                <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                  {t("doctorDashboard.calendar.selectedDateTitle")}
                </p>
                <p className={`mt-0.5 text-sm font-bold ${text.primary(darkMode)}`}>
                  {formatFullDateKey(selectedDateKey, language)}
                </p>
              </div>

              <span
                className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold ${
                  selectedItems.length > 0
                    ? "bg-blue-600 text-white"
                    : darkMode
                      ? "bg-zinc-800 text-slate-400"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {selectedItems.length}
              </span>
            </div>

            <div className="mt-3 flex-1">
              {loading ? (
                <Loading
                  size="sm"
                  label={t("doctorDashboard.calendar.loading")}
                  className="py-6"
                />
              ) : selectedItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div
                    className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full ${
                      darkMode ? "bg-zinc-800 text-slate-500" : "bg-slate-200/70 text-slate-400"
                    }`}
                  >
                    <CalendarDays size={18} />
                  </div>
                  <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                    {t("doctorDashboard.calendar.noAppointments")}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {selectedItems.map((item) => {
                    const initial = String(item.patientName || "P")
                      .trim()
                      .charAt(0)
                      .toUpperCase();

                    return (
                      <li key={item._id}>
                        <Link
                          to={`/doctor/patients/${item.patientId}`}
                          className={`group relative flex items-start gap-3 overflow-hidden rounded-xl border p-3 transition-all ${border(
                            darkMode
                          )} ${
                            darkMode
                              ? "bg-zinc-900 hover:border-blue-500/40 hover:bg-zinc-800/80"
                              : "bg-white hover:border-blue-200 hover:shadow-xs"
                          } ${focusRing(darkMode)}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute inset-y-0 left-0 w-1 ${
                              BAR_COLOR[item.status] || BAR_COLOR.pending
                            }`}
                          />

                          <span
                            aria-hidden="true"
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${accent.softBg(
                              darkMode
                            )}`}
                          >
                            {initial || <UserRound size={14} />}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`truncate text-sm font-semibold ${text.primary(
                                  darkMode
                                )} group-hover:text-blue-600`}
                              >
                                {item.patientName}
                              </span>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${
                                  statusTone[item.status] || statusTone.pending
                                }`}
                              >
                                {t(`doctorDashboard.status.${item.status}`) ||
                                  item.status}
                              </span>
                            </div>
                            <p
                              className={`mt-1 line-clamp-2 text-xs ${text.muted(
                                darkMode
                              )}`}
                            >
                              {item.note || t("doctorDashboard.noNote")}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </PanelCard>
  );
}
