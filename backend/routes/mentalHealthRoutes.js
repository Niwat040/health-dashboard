const express = require("express");

const {
  getMentalHealthRecords,
  createMentalHealthRecord,
  updateMentalHealthRecord,
  deleteMentalHealthRecord,
} = require("../controllers/mentalHealthController");

const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/rbacMiddleware");
const patientOnly = requireRole("user");

const router = express.Router();

// ทุก API ต้องผ่าน protect (JWT) + patientOnly (RBAC) ก่อน
router.route("/")
  .get(protect, patientOnly, getMentalHealthRecords)
  .post(protect, patientOnly, createMentalHealthRecord);

router.route("/:id")
  .put(protect, patientOnly, updateMentalHealthRecord)
  .delete(protect, patientOnly, deleteMentalHealthRecord);

module.exports = router;