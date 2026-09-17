const express = require("express");

const {
  getHealthRecords,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord
} = require("../controllers/healthController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getHealthRecords);
router.post("/", protect, createHealthRecord);
router.put("/:id", protect, updateHealthRecord);
router.delete("/:id", protect, deleteHealthRecord);

module.exports = router;