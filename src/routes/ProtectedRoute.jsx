import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Forbidden from "../pages/Forbidden";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  // รอให้ AuthContext ตรวจสอบ Token กับ Backend เสร็จก่อน
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-500">
          กำลังตรวจสอบการเข้าสู่ระบบ...
        </p>
      </div>
    );
  }

  // ถ้าไม่มีผู้ใช้ที่ยืนยันตัวตนแล้ว ให้กลับไปหน้า Login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ไม่ส่ง allowedRoles = อนุญาตทุก role ที่ล็อกอินแล้ว (พฤติกรรมเดิม)
  // ไม่มีสิทธิ์ = แสดงหน้า 403 (ไม่ redirect เพื่อเลี่ยง redirect loop)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Forbidden />;
  }

  return children;
}