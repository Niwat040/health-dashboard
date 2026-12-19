import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronsLeft,
  ChevronsRight,
  HeartPulse,
  LogOut,
  Search,
  X
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import {
  border,
  doctorNav,
  doctorPanel,
  doctorRail,
  doctorRailIndicator,
  doctorShell,
  doctorTooltip,
  field,
  focusRing,
  text
} from "../../design/designTokens";
import {
  filterDoctorMenu,
  isDoctorMenuItemActive
} from "./doctorNav";

// Sidebar เฉพาะแพทย์: Icon Rail (ซ้าย) + Main Navigation Panel
// ยุบ/ขยายจำสถานะด้วย localStorage คีย์ของแพทย์เท่านั้น
const STORAGE_KEY = "doctorSidebarCollapsed";

const roleLabelKeys = {
  user: "nav.roles.user",
  doctor: "nav.roles.doctor",
  admin: "nav.roles.admin"
};

export default function DoctorSidebar({ onClose }) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate("/login");
  };

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [query, setQuery] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(collapsed));
    } catch {
      // เบราว์เซอร์ปิด localStorage — ใช้สถานะในหน่วยความจำต่อ
    }
  }, [collapsed]);

  const sections = useMemo(() => filterDoctorMenu(query, t), [query, t]);
  const allItems = useMemo(
    () => filterDoctorMenu("").flatMap((section) => section.items),
    []
  );

  const displayName = user?.name || user?.email || "แพทย์";
  const initial = displayName.trim().charAt(0).toUpperCase() || "D";

  const closeMobile = () => onClose?.();
  const isActive = (path) => isDoctorMenuItemActive(path, pathname);

  // ไอคอนแถวเดียวที่ใช้ทั้งใน Rail และ Panel
  const iconClass = "h-5 w-5 shrink-0";

  return (
    <aside className={`${doctorShell(darkMode)} h-full`}>
      {/* Backdrop สำหรับมือถือ: อยู่ใน stacking context ของตัวห่อ sidebar
          จึงเลื่อนออกจอไปพร้อมกันเมื่อ drawer ปิด */}
      <div
        onClick={closeMobile}
        aria-hidden="true"
        className="fixed left-0 top-0 -z-10 h-screen w-screen bg-slate-900/40 md:hidden"
      />

      {/* ===== 1) Icon Rail ===== */}
      <div className={doctorRail(darkMode)} aria-hidden="false">
        <Link
          to="/doctor"
          onClick={closeMobile}
          title="Doctor Dashboard"
          className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white ${focusRing(
            darkMode
          )}`}
        >
          <HeartPulse size={20} />
        </Link>

        <nav className="flex flex-1 flex-col items-center gap-1" aria-label="เมนูลัดแพทย์">
          {allItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobile}
                aria-label={t(item.nameKey)}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${focusRing(
                  darkMode
                )} ${active ? doctorNav.active(darkMode) : doctorNav.idle(darkMode)}`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className={`absolute -left-2 h-5 w-1 rounded-full ${doctorRailIndicator}`}
                  />
                )}

                <Icon className={iconClass} />

                {/* Tooltip จำเป็นเฉพาะตอนยุบแผง — ตอนขยายมีชื่อเมนูอยู่ในแผงแล้ว */}
                {collapsed && (
                  <span className={doctorTooltip(darkMode)}>{t(item.nameKey)}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={handleLogout}
            aria-label={t("nav.logout")}
            title={t("nav.logout")}
            className={`group relative flex h-10 w-10 items-center justify-center rounded-xl text-red-500 transition-colors ${
              darkMode ? "hover:bg-red-500/15" : "hover:bg-red-50"
            } ${focusRing(darkMode)}`}
          >
            <LogOut size={18} />
            {collapsed && (
              <span className={doctorTooltip(darkMode)}>{t("nav.logout")}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? t("nav.expandSidebar") : t("nav.collapseSidebar")}
            aria-expanded={!collapsed}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${border(
              darkMode
            )} ${doctorNav.idle(darkMode)} ${focusRing(darkMode)}`}
          >
            {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          </button>
        </div>
      </div>

      {/* ===== 2) Main Navigation Panel ===== */}
      <div
        className={`${doctorPanel} w-64 overflow-hidden transition-[width,opacity] duration-200 ease-out ${
          collapsed ? "md:pointer-events-none md:w-0 md:opacity-0" : "md:opacity-100"
        }`}
      >
        <div className="flex w-64 flex-1 flex-col px-3 py-3">
          {/* หัวแผง: logo + ปุ่มยุบ + ปุ่มปิด (มือถือ) */}
          <div className="mb-3 flex items-center gap-2 px-1">
            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm font-bold ${text.primary(darkMode)}`}>
                Health Care
              </p>
              <p className={`truncate text-xs ${text.muted(darkMode)}`}>
                {t("nav.doctorWorkspace")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label={t("nav.collapseSidebar")}
              className={`hidden rounded-lg p-1.5 transition-colors md:block ${doctorNav.idle(
                darkMode
              )} ${focusRing(darkMode)}`}
            >
              <ChevronsLeft size={18} />
            </button>

            <button
              type="button"
              onClick={closeMobile}
              aria-label={t("nav.closeMenu")}
              className={`rounded-lg p-1.5 transition-colors md:hidden ${doctorNav.idle(
                darkMode
              )} ${focusRing(darkMode)}`}
            >
              <X size={18} />
            </button>
          </div>

          {/* ค้นหาเมนูแพทย์ */}
          <div className="relative mb-2">
            <Search
              size={16}
              aria-hidden="true"
              className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${
                darkMode ? "text-slate-500" : "text-slate-400"
              }`}
            />

            <label htmlFor="doctor-menu-search" className="sr-only">
              {t("nav.searchMenuLabel")}
            </label>

            <input
              id="doctor-menu-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("nav.searchMenu")}
              className={`${field(darkMode)} pl-9 text-sm`}
            />
          </div>

          {/* กลุ่มเมนู */}
          <nav className="flex-1 space-y-4 overflow-y-auto" aria-label={t("nav.mainMenu")}>
            {sections.length === 0 && (
              <p className={`px-3 py-4 text-xs ${text.muted(darkMode)}`}>
                {t("nav.menuNotFound")}
              </p>
            )}

            {sections.map((section) => (
              <div key={section.id}>
                <p
                  className={`px-3 pb-1 text-xs font-semibold uppercase tracking-wider ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {t(section.labelKey)}
                </p>

                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={closeMobile}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${focusRing(
                          darkMode
                        )} ${active ? doctorNav.active(darkMode) : doctorNav.idle(darkMode)}`}
                      >
                        <Icon className={iconClass} />
                        <span className="truncate font-medium">{t(item.nameKey)}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* ส่วนล่าง: โปรไฟล์แพทย์ + ปุ่มออกจากระบบ */}
          <div
            className={`mt-3 rounded-xl p-2.5 ${
              darkMode ? "bg-zinc-800" : "bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  darkMode ? "bg-blue-900 text-blue-300" : "bg-blue-100 text-blue-700"
                }`}
              >
                {initial}
              </span>

              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-xs font-semibold ${text.primary(darkMode)}`}
                  title={displayName}
                >
                  {displayName}
                </p>
                <p className={`truncate text-xs ${text.muted(darkMode)}`}>
                  {t(roleLabelKeys[user?.role] || "nav.roles.member")}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-600 ${focusRing(
                darkMode
              )}`}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>{t("nav.logout")}</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
