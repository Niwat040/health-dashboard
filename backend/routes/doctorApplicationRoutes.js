const express = require("express");
const {
  submitDoctorApplication,
  listDoctorApplications,
  reviewDoctorApplication
} = require("../controllers/doctorApplicationController");

const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/rbacMiddleware");

// ผู้ป่วย: ส่งใบสมัครเป็นแพทย์ (ต้องล็อกอินและเป็น role user)
const router = express.Router();

router.post("/", protect, requireRole("user"), submitDoctorApplication);

// ผู้ดูแลระบบ: ตรวจรายการและอนุมัติ/ปฏิเสธใบสมัคร
const adminRouter = express.Router();

adminRouter.get("/", protect, requireRole("admin"), listDoctorApplications);

adminRouter.patch(
  "/:userId",
  protect,
  requireRole("admin"),
  reviewDoctorApplication
);

module.exports = { router, adminRouter };
