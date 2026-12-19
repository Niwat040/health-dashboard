const express = require("express");

const {
  getMedicalHistories,
  createMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory
} = require("../controllers/medicalHistoryController");

const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/rbacMiddleware");
const patientOnly = requireRole("user");

const router = express.Router();

router.get("/", protect, patientOnly, getMedicalHistories);

router.post("/", protect, patientOnly, createMedicalHistory);

router.put("/:id", protect, patientOnly, updateMedicalHistory);

router.delete("/:id", protect, patientOnly, deleteMedicalHistory);

module.exports = router;