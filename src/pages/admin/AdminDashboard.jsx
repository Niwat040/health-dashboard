import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CalendarCheck,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users
} from "lucide-react";

import StatePanel from "../../components/doctor/StatePanel";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { getDoctorApplications } from "../../services/doctorService";
import { getAdminUsers, getAssignments } from "../../services/adminService";
import {
  border,
  container,
  focusRing,
  ghostButton,
  iconTile,
  kpiValue,
  radii,
  sectionTitle,
  surface,
  surfaceMuted,
  text
} from "../../design/designTokens";

const emptySummary = {
  pending: 0,
  approved: 0,
  rejected: 0,
  activeAssignments: 0,
  endedAssignments: 0,
  doctors: 0,
  patients: 0
};

export default function AdminDashboard() {
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";

  const [summary, setSummary] = useState(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const results = await Promise.allSettled([
        getDoctorApplications("all"),
        getAssignments({ status: "all", limit: 200 }),
        getAdminUsers("doctor", { limit: 200 }),
        getAdminUsers("user", { limit: 200 })
      ]);

      if (cancelled) return;

      const [applicationsResult, assignmentsResult, doctorsResult, patientsResult] =
        results;

      const next = { ...emptySummary };
      const errors = [];

      if (applicationsResult.status === "fulfilled") {
        const applications = Array.isArray(applicationsResult.value)
          ? applicationsResult.value
          : [];

        applications.forEach((application) => {
          if (application.doctorStatus === "pending") next.pending += 1;
          if (application.doctorStatus === "approved") next.approved += 1;
          if (application.doctorStatus === "rejected") next.rejected += 1;
        });
      } else {
        errors.push(
          applicationsResult.reason?.response?.data?.message ||
            "ไม่สามารถโหลดใบสมัครแพทย์ได้"
        );
      }

      if (assignmentsResult.status === "fulfilled") {
        const assignments = Array.isArray(assignmentsResult.value.assignments)
          ? assignmentsResult.value.assignments
          : [];

        assignments.forEach((assignment) => {
          if (assignment.status === "active") next.activeAssignments += 1;
          if (assignment.status === "ended") next.endedAssignments += 1;
        });
      } else {
        errors.push(
          assignmentsResult.reason?.response?.data?.message ||
            "ไม่สามารถโหลดรายการมอบหมายได้"
        );
      }

      if (doctorsResult.status === "fulfilled") {
        next.doctors = doctorsResult.value.count ?? 0;
      } else {
        errors.push("ไม่สามารถโหลดรายชื่อแพทย์ได้");
      }

      if (patientsResult.status === "fulfilled") {
        next.patients = patientsResult.value.count ?? 0;
      } else {
        errors.push("ไม่สามารถโหลดรายชื่อผู้ป่วยได้");
      }

      setSummary(next);
      setError(errors.join(" · "));
      setLoading(false);
    };

    load().catch((requestError) => {
      if (cancelled) return;

      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถโหลดข้อมูลภาพรวมได้ กรุณาลองใหม่"
      );
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  const cards = [
    {
      key: "pending",
      title: isEn ? "Pending Applications" : "ใบสมัครรออนุมัติ",
      value: summary.pending,
      icon: <ShieldCheck size={20} />
    },
    {
      key: "approved",
      title: isEn ? "Approved Doctors" : "แพทย์ที่อนุมัติแล้ว",
      value: summary.approved,
      icon: <Stethoscope size={20} />
    },
    {
      key: "doctors",
      title: isEn ? "Total Doctors" : "บัญชีแพทย์ทั้งหมด",
      value: summary.doctors,
      icon: <UserRound size={20} />
    },
    {
      key: "patients",
      title: isEn ? "Total Patients" : "ผู้ป่วยทั้งหมด",
      value: summary.patients,
      icon: <Users size={20} />
    },
    {
      key: "activeAssignments",
      title: isEn ? "Active Assignments" : "การมอบหมายที่ใช้งานอยู่",
      value: summary.activeAssignments,
      icon: <CalendarCheck size={20} />
    },
    {
      key: "endedAssignments",
      title: isEn ? "Ended Assignments" : "การมอบหมายที่สิ้นสุดแล้ว",
      value: summary.endedAssignments,
      icon: <CalendarCheck size={20} />
    }
  ];

  return (
    <div className={`${container} space-y-6`}>
      <header
        className={`border p-5 sm:p-6 ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className={iconTile(darkMode, "h-11 w-11")} aria-hidden="true">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className={`text-xl sm:text-2xl font-bold ${text.primary(darkMode)}`}>
                {isEn ? "Admin Dashboard" : "แดชบอร์ดผู้ดูแลระบบ"}
              </h1>
              <p className={`text-xs sm:text-sm ${text.muted(darkMode)}`}>
                {isEn
                  ? "Real-time overview of doctor applications, users, and assignments."
                  : "สรุปข้อมูลจริงจากระบบใบสมัครแพทย์ ผู้ใช้งาน และการมอบหมาย"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>{isEn ? "Refresh" : "รีเฟรช"}</span>
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm ${
            darkMode
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <StatePanel
          variant="loading"
          message={isEn ? "Loading admin overview..." : "กำลังโหลดข้อมูลภาพรวมผู้ดูแลระบบ..."}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.key}
              className={`flex flex-col justify-between border p-5 ${radii.card} ${surface(
                darkMode
              )}`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className={`text-sm font-medium ${text.muted(darkMode)}`}>
                  {card.title}
                </p>
                <div className={iconTile(darkMode, "h-10 w-10 rounded-full")} aria-hidden="true">
                  {card.icon}
                </div>
              </div>
              <p className={`mt-4 ${kpiValue} ${text.primary(darkMode)}`}>
                {card.value}
              </p>
            </article>
          ))}
        </div>
      )}

      <section
        className={`border p-5 sm:p-6 space-y-4 ${radii.card} ${surface(darkMode)}`}
      >
        <h2 className={sectionTitle(darkMode)}>
          {isEn ? "Quick Actions" : "ทางลัดการจัดการ"}
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            to="/admin/doctor-applications"
            className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${border(
              darkMode
            )} ${surfaceMuted(darkMode)} hover:border-blue-500/40 ${focusRing(darkMode)}`}
          >
            <div className="flex items-center gap-3">
              <div className={iconTile(darkMode, "h-10 w-10 rounded-full")} aria-hidden="true">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                  {isEn ? "Review Doctor Applications" : "ตรวจสอบใบสมัครแพทย์"}
                </p>
                <p className={`text-xs ${text.muted(darkMode)}`}>
                  {isEn
                    ? `${summary.pending} pending review`
                    : `รออนุมัติ ${summary.pending} รายการ`}
                </p>
              </div>
            </div>
            <ChevronRight size={18} className={text.muted(darkMode)} aria-hidden="true" />
          </Link>

          <Link
            to="/admin/assignments"
            className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${border(
              darkMode
            )} ${surfaceMuted(darkMode)} hover:border-blue-500/40 ${focusRing(darkMode)}`}
          >
            <div className="flex items-center gap-3">
              <div className={iconTile(darkMode, "h-10 w-10 rounded-full")} aria-hidden="true">
                <Users size={18} />
              </div>
              <div>
                <p className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                  {isEn ? "Manage Doctor–Patient Assignments" : "มอบหมายแพทย์ให้ผู้ป่วย"}
                </p>
                <p className={`text-xs ${text.muted(darkMode)}`}>
                  {isEn
                    ? `${summary.activeAssignments} active assignments`
                    : `ใช้งานอยู่ ${summary.activeAssignments} รายการ`}
                </p>
              </div>
            </div>
            <ChevronRight size={18} className={text.muted(darkMode)} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
