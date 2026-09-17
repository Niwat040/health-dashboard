const express = require("express");

const {
  getMedications,
  createMedication,
  updateMedication,
  deleteMedication
} = require("../controllers/medicationController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getMedications);

router.post("/", protect, createMedication);

router.put("/:id", protect, updateMedication);

router.delete("/:id", protect, deleteMedication);

module.exports = router;