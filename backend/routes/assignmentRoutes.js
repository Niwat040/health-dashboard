const express = require("express");

const {
  listAssignments,
  assignPatient,
  endAssignment
} = require("../controllers/assignmentController");
const { getMyPatients } = require("../controllers/doctorController");
const {
  getDoctorOverview,
  getDoctorFollowUpsByMonth
} = require("../controllers/doctorOverviewController");

const { protect } = require("../middleware/authMiddleware");
const {
  requireRole,
  requireApprovedDoctor
} = require("../middleware/rbacMiddleware");

// ผู้ดูแลระบบ: มอบหมาย / สิ้นสุด / ดูรายการ (เฉพาะ admin)
const adminRouter = express.Router();

adminRouter.use(protect, requireRole("admin"));

adminRouter.route("/")
  .get(listAssignments)
  .post(assignPatient);

adminRouter.patch("/:id/end", endAssignment);

// แพทย์: ต้องเป็นบัญชีแพทย์ที่อนุมัติแล้วเท่านั้น
const doctorRouter = express.Router();

doctorRouter.use(protect, requireApprovedDoctor);

doctorRouter.get("/patients", getMyPatients);

// D2/D5: ตัวเลข KPI และสรุปภาพรวมจาก aggregation ฝั่งเซิร์ฟเวอร์
doctorRouter.get("/overview", getDoctorOverview);

// D5: รายการนัดติดตามรายเดือนสำหรับปฏิทินบนแดชบอร์ดแพทย์
doctorRouter.get("/follow-ups", getDoctorFollowUpsByMonth);

module.exports = {
  adminRouter,
  doctorRouter
};
