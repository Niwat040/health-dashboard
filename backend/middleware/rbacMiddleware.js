// RBAC middleware — ต้องใช้ต่อจาก protect ใน authMiddleware.js
// role ถูกอ่านจาก req.user (โหลดสดจาก DB) ไม่ใช่จาก JWT payload หรือ header

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Not authorized, no user context"
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Forbidden: insufficient permissions"
      });
    }

    next();
  };
};

// ยังไม่ผูกกับ route ใด — จะใช้กับ route ของแพทย์ใน Phase 5.2
const requireApprovedDoctor = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Not authorized, no user context"
    });
  }

  if (
    req.user.role !== "doctor" ||
    req.user.doctorStatus !== "approved"
  ) {
    return res.status(403).json({
      message: "Forbidden: approved doctor account required"
    });
  }

  next();
};

module.exports = { requireRole, requireApprovedDoctor };
