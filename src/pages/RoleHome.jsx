import { lazy } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import PatientDataProviders from "../context/PatientDataProviders";
import Forbidden from "./Forbidden";

// Dashboard เดิมของ Patient (โหลดเมื่อต้องใช้เท่านั้น)
const Dashboard = lazy(() => import("./Dashboard"));

export default function RoleHome() {
  const { user } = useAuth();

  // หากเป็นผู้สมัครแพทย์ที่อยู่ระหว่างรอตรวจสอบหรือถูกปฏิเสธ ให้ไปหน้าสถานะใบสมัครโดยตรง
  if (
    user?.role === "user" &&
    (user?.doctorStatus === "pending" || user?.doctorStatus === "rejected")
  ) {
    return <Navigate to="/doctor-application" replace />;
  }

  // Patient ใช้ Dashboard เดิม พร้อม provider ข้อมูลสุขภาพ
  if (user?.role === "user") {
    return (
      <PatientDataProviders>
        <Dashboard />
      </PatientDataProviders>
    );
  }

  // แพทย์และผู้ดูแลระบบมีหน้าแรกของตัวเอง
  if (user?.role === "doctor") {
    return <Navigate to="/doctor" replace />;
  }

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  // role ที่ไม่รู้จัก (หรือไม่มี role) ต้องไม่หลุดเข้าหน้าข้อมูลผู้ป่วย
  return <Forbidden />;
}
