import { NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import DoctorSidebar from "./doctor/DoctorSidebar";

import {
  LayoutDashboard,
  FileHeart,
  ChartLine,
  Bot,
  User,
  Settings,
  X,
  HeartPulse,
  Brain,
  Stethoscope,
  ShieldCheck,
  UserRound,
  Users,
  LogOut,
  FileText,
  CalendarClock
} from "lucide-react";

import { focusRing, nav, sectionLabel } from "../design/designTokens";

// เมนูทั้งหมดแบ่งตามกลุ่ม เพื่อให้แพทย์/ผู้ดูแลระบบเห็นเมนูของตนชัดเจน
const menuSections = [
  {
    id: "patient",
    labelKey: "nav.sections.patient",
    items: [
      {
        nameKey: "nav.items.dashboard",
        path: "/",
        icon: <LayoutDashboard size={20} />,
        roles: ["user"],
        end: true
      },
      {
        nameKey: "nav.items.records",
        path: "/records",
        icon: <FileHeart size={20} />,
        roles: ["user"]
      },
      {
        nameKey: "nav.items.mentalHealth",
        path: "/mental-health",
        icon: <Brain size={20} />,
        roles: ["user"]
      },
      {
        nameKey: "nav.items.analytics",
        path: "/analytics",
        icon: <ChartLine size={20} />,
        roles: ["user"]
      }
    ]
  },
  {
    id: "patient-clinic",
    labelTh: "จากแพทย์ (อ่านอย่างเดียว)",
    labelEn: "From Doctor (Read-only)",
    items: [
      {
        labelTh: "คำแนะนำจากแพทย์",
        labelEn: "Recommendations",
        path: "/recommendations",
        icon: <FileText size={20} />,
        roles: ["user"]
      },
      {
        labelTh: "รายการติดตามผล",
        labelEn: "Follow-ups",
        path: "/follow-ups",
        icon: <CalendarClock size={20} />,
        roles: ["user"]
      }
    ]
  },
  {
    id: "patient-account",
    labelTh: "บัญชีและระบบ",
    labelEn: "Account & System",
    items: [
      {
        nameKey: "nav.items.assistant",
        path: "/assistant",
        icon: <Bot size={20} />,
        roles: ["user"]
      },
      {
        nameKey: "nav.items.profile",
        path: "/profile",
        icon: <User size={20} />,
        roles: ["user"]
      },
      {
        nameKey: "nav.items.doctorApplication",
        path: "/doctor-application",
        icon: <Stethoscope size={20} />,
        roles: ["user"]
      }
    ]
  },
  {
    id: "doctor",
    labelKey: "nav.sections.doctor",
    items: [
      {
        nameKey: "nav.items.doctorDashboard",
        path: "/doctor",
        icon: <LayoutDashboard size={20} />,
        roles: ["doctor"],
        end: true
      },
      {
        nameKey: "nav.items.myPatients",
        path: "/doctor/patients",
        icon: <Users size={20} />,
        roles: ["doctor"]
      },
      {
        nameKey: "nav.items.doctorProfile",
        path: "/doctor/profile",
        icon: <UserRound size={20} />,
        roles: ["doctor"]
      }
    ]
  },
  {
    id: "admin",
    labelKey: "nav.sections.admin",
    items: [
      {
        nameKey: "nav.items.adminDashboard",
        path: "/admin",
        icon: <LayoutDashboard size={20} />,
        roles: ["admin"],
        end: true
      },
      {
        nameKey: "nav.items.doctorApplications",
        path: "/admin/doctor-applications",
        icon: <ShieldCheck size={20} />,
        roles: ["admin"]
      },
      {
        nameKey: "nav.items.assignments",
        path: "/admin/assignments",
        icon: <Users size={20} />,
        roles: ["admin"]
      }
    ]
  },
  {
    id: "general",
    labelKey: "nav.sections.general",
    items: [
      {
        nameKey: "nav.items.settings",
        path: "/settings",
        icon: <Settings size={20} />,
        roles: ["user", "doctor", "admin"]
      }
    ]
  }
];

const roleLabelKeys = {
  user: "nav.roles.user",
  doctor: "nav.roles.doctor",
  admin: "nav.roles.admin"
};

export default function Sidebar({ onClose }) {
  const { darkMode } = useTheme();
  const { t, language } = useLanguage();
  const isEn = language === "en";
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate("/login");
  };

  // แพทย์ใช้ Sidebar แบบใหม่ (Icon Rail + Main Panel) — patient/admin ใช้ JSX ด้านล่างเดิมทั้งหมด
  if (user?.role === "doctor") {
    return <DoctorSidebar onClose={onClose} />;
  }

  // แสดงเฉพาะเมนูที่ role ปัจจุบันมีสิทธิ์
  // ซ่อนเมนูสมัครแพทย์จากผู้ใช้ทั่วไป (แสดงเฉพาะผู้ที่กำลังรออนุมัติ/ถูกปฏิเสธ)
  const isDoctorApplicant =
    user?.role === "user" &&
    (user?.doctorStatus === "pending" || user?.doctorStatus === "rejected");

  const visibleSections = menuSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (!item.roles.includes(user?.role)) return false;
        if (item.path === "/doctor-application" && !isDoctorApplicant) {
          return false;
        }
        return true;
      })
    }))
    .filter((section) => section.items.length > 0);

  const initial = String(user?.name || "U").trim().charAt(0).toUpperCase();

  return (
    <aside
      className={`flex min-h-screen w-64 flex-col p-5 transition-colors ${
        darkMode
          ? "border-r border-[#A8E6CF]/[0.08] bg-[#121C18] text-[#F1F5F2]"
          : "border-r border-slate-200 bg-white text-slate-900"
      }`}
    >
      {/* Mobile Close */}
      <button
        type="button"
        onClick={onClose}
        aria-label={t("nav.closeMenu")}
        className={`mb-4 self-end rounded-lg p-2 transition-colors md:hidden ${
          darkMode ? "hover:bg-slate-800" : "hover:bg-slate-100"
        }`}
      >
        <X size={22} />
      </button>

      {/* Logo */}
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-blue-600 p-2 text-white">
          <HeartPulse size={24} />
        </div>

        <div>
          <h2 className="text-xl font-bold">Health Care</h2>

          <p
            className={`text-xs ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {t("nav.personalHealth")}
          </p>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1 overflow-y-auto" aria-label={t("nav.mainMenu")}>
        {visibleSections.map((section) => (
          <div key={section.id}>
            <p className={sectionLabel(darkMode)}>
              {section.labelKey
                ? t(section.labelKey)
                : isEn
                  ? section.labelEn
                  : section.labelTh}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${focusRing(
                      darkMode
                    )} ${
                      isActive
                        ? darkMode
                          ? nav.activeDark
                          : nav.active
                        : nav.idle(darkMode)
                    }`
                  }
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span className="font-medium">
                    {item.nameKey
                      ? t(item.nameKey)
                      : isEn
                        ? item.labelEn
                        : item.labelTh}
                  </span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom User Card */}
      {user?.role !== "doctor" && (
        <div
          className={`mt-6 rounded-2xl p-3 ${
            darkMode
              ? "border border-[#A8E6CF]/[0.08] bg-[#1A2722]/90"
              : "bg-slate-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                darkMode
                  ? "bg-blue-900 text-blue-300"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-bold" title={user?.name || "User"}>
                {user?.name || "User"}
              </p>

              <p
                className={`text-xs ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {t(roleLabelKeys[user?.role] || "nav.roles.member")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-600 ${focusRing(
              darkMode
            )}`}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>{t("nav.logout")}</span>
          </button>
        </div>
      )}
    </aside>
  );
}
