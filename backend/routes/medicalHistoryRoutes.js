const express = require("express");

const {
  getMedicalHistories,
  createMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory
} = require("../controllers/medicalHistoryController");

const router = express.Router();

router.get("/", getMedicalHistories);

router.post("/", createMedicalHistory);

router.put("/:id", updateMedicalHistory);

router.delete("/:id", deleteMedicalHistory);

module.exports = router;