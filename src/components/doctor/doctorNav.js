import {
  LayoutDashboard,
  Settings,
  UserRound,
  Users
} from "lucide-react";

// เมนูของแพทย์เท่านั้น — ไม่มี URL ใหม่ ทุก path มี route อยู่แล้วใน AppRoutes
// (ไอคอนเก็บเป็น component ไม่ใช่ JSX เพื่อให้ไฟล์นี้ไม่ใช่ .jsx)
export const doctorMenuSections = [
  {
    id: "doctor",
    label: "พื้นที่แพทย์",
    labelKey: "nav.sections.doctor",
    items: [
      { name: "Doctor Dashboard", nameKey: "nav.items.doctorDashboard", path: "/doctor", icon: LayoutDashboard },
      { name: "My Patients", nameKey: "nav.items.myPatients", path: "/doctor/patients", icon: Users },
      { name: "Doctor Profile", nameKey: "nav.items.doctorProfile", path: "/doctor/profile", icon: UserRound }
    ]
  },
  {
    id: "general",
    label: "ทั่วไป",
    labelKey: "nav.sections.general",
    items: [{ name: "Settings", nameKey: "nav.items.settings", path: "/settings", icon: Settings }]
  }
];

// รายการแบน ใช้ทั้งช่องค้นหาและไอคอนใน Icon Rail
export const doctorMenuItems = doctorMenuSections.flatMap(
  (section) => section.items
);

// /doctor ต้องตรงเป๊ะ · /doctor/patients ต้อง active ตอนอยู่ใน /doctor/patients/:id
export function isDoctorMenuItemActive(path, pathname) {
  if (path === "/doctor") return pathname === "/doctor";
  return pathname === path || pathname.startsWith(`${path}/`);
}

// ค้นหาเฉพาะชื่อเมนูของแพทย์ (ไม่ค้นเนื้อหาหน้า)
export function filterDoctorMenu(query, t) {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return doctorMenuSections;

  return doctorMenuSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        const display = t && item.nameKey ? t(item.nameKey) : item.name;
        return (
          display.toLowerCase().includes(keyword) ||
          item.name.toLowerCase().includes(keyword)
        );
      })
    }))
    .filter((section) => section.items.length > 0);
}
