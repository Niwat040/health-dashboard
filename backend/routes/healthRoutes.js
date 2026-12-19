const express = require("express");

const {
  getHealthRecords,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord
} = require("../controllers/healthController");

const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/rbacMiddleware");
const patientOnly = requireRole("user");

const router = express.Router();

router.get("/", protect, patientOnly, getHealthRecords);
router.post("/", protect, patientOnly, createHealthRecord);
router.put("/:id", protect, patientOnly, updateHealthRecord);
router.delete("/:id", protect, patientOnly, deleteHealthRecord);

module.exports = router;