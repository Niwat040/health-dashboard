import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import PatientDataProviders from "../context/PatientDataProviders";
import RoleHome from "../pages/RoleHome";

// โหลดหน้าเมื่อผู้ใช้เข้าใช้งานหน้านั้น
const HealthRecords = lazy(() => import("../pages/HealthRecords"));
const Analytics = lazy(() => import("../pages/Analytics"));
const MedicalHistory = lazy(() => import("../pages/MedicalHistory"));
const Medications = lazy(() => import("../pages/Medications"));
const Appointments = lazy(() => import("../pages/Appointments"));
const AIAssistant = lazy(() => import("../pages/AIAssistant"));
const Profile = lazy(() => import("../pages/Profile"));
const Settings = lazy(() => import("../pages/Settings"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const MentalHealth = lazy(() => import("../pages/MentalHealth"));
const MyRecommendations = lazy(() => import("../pages/MyRecommendations"));
const MyFollowUps = lazy(() => import("../pages/MyFollowUps"));
const DoctorApplication = lazy(() => import("../pages/DoctorApplication"));
const AdminDoctorApplications = lazy(
  () => import("../pages/admin/DoctorApplications")
);
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminAssignments = lazy(() => import("../pages/admin/Assignments"));
const DoctorDashboard = lazy(
  () => import("../pages/doctor/DoctorDashboard")
);
const DoctorPatientList = lazy(() => import("../pages/doctor/PatientList"));
const DoctorPatientDetail = lazy(
  () => import("../pages/doctor/PatientDetail")
);
const DoctorProfile = lazy(() => import("../pages/doctor/DoctorProfile"));
const DoctorLayout = lazy(() => import("../components/doctor/DoctorLayout"));

// พื้นที่ของผู้ป่วย: ต้องเป็น role user และโหลด Provider ข้อมูลสุขภาพเฉพาะที่นี่
function PatientArea() {
  return (
    <ProtectedRoute allowedRoles={["user"]}>
      <PatientDataProviders>
        <Outlet />
      </PatientDataProviders>
    </ProtectedRoute>
  );
}

// พื้นที่ของผู้ป่วยที่ไม่ต้องใช้ Provider ข้อมูลสุขภาพ (เช่น ฟอร์มสมัครแพทย์)
function PatientOnlyArea() {
  return (
    <ProtectedRoute allowedRoles={["user"]}>
      <Outlet />
    </ProtectedRoute>
  );
}

// พื้นที่ของผู้ดูแลระบบ
function AdminArea() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <Outlet />
    </ProtectedRoute>
  );
}

// พื้นที่ของแพทย์: ต้องเป็น role doctor เท่านั้น
// (การตรวจสถานะอนุมัติแพทย์เกิดที่ Backend ทุกคำขอ)
function DoctorArea() {
  return (
    <ProtectedRoute allowedRoles={["doctor"]}>
      <Outlet />
    </ProtectedRoute>
  );
}

export default function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-slate-500 dark:text-zinc-300">
          กำลังโหลดหน้า...
        </div>
      }
    >
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* หน้าแรกแยกตาม role (user = Dashboard เดิม) */}
          <Route path="/" element={<RoleHome />} />

          {/* ทุก role ที่ล็อกอินแล้ว */}
          <Route path="/settings" element={<Settings />} />

          {/* Patient-only Routes */}
          <Route element={<PatientArea />}>
            <Route path="/records" element={<HealthRecords />} />
            <Route path="/mental-health" element={<MentalHealth />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/history" element={<MedicalHistory />} />
            <Route path="/medications" element={<Medications />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/assistant" element={<AIAssistant />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Patient-only (ไม่ต้องใช้ Provider ข้อมูลสุขภาพ) */}
          <Route element={<PatientOnlyArea />}>
            <Route
              path="/recommendations"
              element={<MyRecommendations />}
            />
            <Route
              path="/follow-ups"
              element={<MyFollowUps />}
            />
            <Route
              path="/doctor-application"
              element={<DoctorApplication />}
            />
          </Route>

          {/* Admin-only Routes */}
          <Route element={<AdminArea />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route
              path="/admin/doctor-applications"
              element={<AdminDoctorApplications />}
            />
            <Route path="/admin/assignments" element={<AdminAssignments />} />
          </Route>

          {/* Doctor-only Routes */}
          <Route element={<DoctorArea />}>
            <Route
              path="/doctor"
              element={
                <DoctorLayout>
                  <DoctorDashboard />
                </DoctorLayout>
              }
            />
            <Route
              path="/doctor/patients"
              element={
                <DoctorLayout>
                  <DoctorPatientList />
                </DoctorLayout>
              }
            />
            <Route
              path="/doctor/patients/:patientId"
              element={
                <DoctorLayout>
                  <DoctorPatientDetail />
                </DoctorLayout>
              }
            />
            <Route
              path="/doctor/profile"
              element={
                <DoctorLayout>
                  <DoctorProfile />
                </DoctorLayout>
              }
            />
          </Route>
        </Route>

        {/* Unknown URL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}