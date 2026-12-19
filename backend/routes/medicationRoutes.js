const express = require("express");

const {
  getMedications,
  createMedication,
  updateMedication,
  deleteMedication
} = require("../controllers/medicationController");

const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/rbacMiddleware");
const patientOnly = requireRole("user");

const router = express.Router();

router.get("/", protect, patientOnly, getMedications);

router.post("/", protect, patientOnly, createMedication);

router.put("/:id", protect, patientOnly, updateMedication);

router.delete("/:id", protect, patientOnly, deleteMedication);

module.exports = router;