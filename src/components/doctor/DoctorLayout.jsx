import { Outlet } from "react-router-dom";

import { container } from "../../design/designTokens";

// โครงเฉพาะพื้นที่แพทย์ (ซ่อน Topbar ช่องค้นหาชั่วคราวตามคำสั่งผู้ใช้)
// (Navbar และ Sidebar เดิมยังมาจาก DashboardLayout ตามเดิม)
export default function DoctorLayout({ children }) {
  return (
    <div className="space-y-4">
      <div className={container}>{children || <Outlet />}</div>
    </div>
  );
}
