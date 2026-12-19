import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users
} from "lucide-react";

import { Card, SectionTitle, StatCard } from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import { getDoctorApplications } from "../../services/doctorService";
import { getAdminUsers, getAssignments } from "../../services/adminService";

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
        const assignments = Array.isArray(
          assignmentsResult.value.assignments
        )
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

  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";

  const cards = [
    {
      title: "ใบสมัครรออนุมัติ",
      value: summary.pending,
      icon: <ShieldCheck size={24} />
    },
    {
      title: "แพทย์ที่อนุมัติแล้ว",
      value: summary.approved,
      icon: <Stethoscope size={24} />
    },
    {
      title: "บัญชีแพทย์ทั้งหมด",
      value: summary.doctors,
      icon: <UserRound size={24} />
    },
    {
      title: "ผู้ป่วยทั้งหมด",
      value: summary.patients,
      icon: <Users size={24} />
    },
    {
      title: "การมอบหมายที่ใช้งานอยู่",
      value: summary.activeAssignments,
      icon: <CalendarCheck size={24} />
    },
    {
      title: "การมอบหมายที่สิ้นสุดแล้ว",
      value: summary.endedAssignments,
      icon: <CalendarCheck size={24} />
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle
          title="แดชบอร์ดผู้ดูแลระบบ"
          subtitle="สรุปจากข้อมูลที่ API รองรับจริง"
        />

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${
            darkMode
              ? "border-zinc-700 text-slate-300 hover:bg-zinc-800"
              : "border-slate-300 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <RefreshCw size={15} />
          รีเฟรช
        </button>
      </div>

      {error && (
        <Card>
          <p className="flex items-center gap-2 text-sm text-red-500">
            <AlertCircle size={16} />
            {error}
          </p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={loading ? "..." : card.value}
            icon={card.icon}
          />
        ))}
      </div>

      <Card>
        <h3 className="text-lg font-bold">ทางลัด</h3>

        <div className="mt-3 space-y-2">
          <Link
            to="/admin/doctor-applications"
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors ${
              darkMode
                ? "border-zinc-700 hover:bg-zinc-800"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span>ตรวจสอบใบสมัครแพทย์</span>
            <ArrowRight size={16} className="text-blue-600" />
          </Link>

          <Link
            to="/admin/assignments"
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors ${
              darkMode
                ? "border-zinc-700 hover:bg-zinc-800"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span>มอบหมายแพทย์ให้ผู้ป่วย</span>
            <ArrowRight size={16} className="text-blue-600" />
          </Link>
        </div>

        <p className={`mt-4 text-xs ${mutedText}`}>
          ตัวเลขทั้งหมดคำนวณจาก API ที่มีอยู่ (ใบสมัครแพทย์, การมอบหมาย,
          รายชื่อผู้ใช้) ไม่มีข้อมูลสรุปที่สร้างขึ้นเอง
        </p>
      </Card>
    </div>
  );
}
