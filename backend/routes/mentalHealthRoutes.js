const express = require("express");

const {
  getMentalHealthRecords,
  createMentalHealthRecord,
  updateMentalHealthRecord,
  deleteMentalHealthRecord
} = require("../controllers/mentalHealthController");

const router = express.Router();

router.get("/", getMentalHealthRecords);
router.post("/", createMentalHealthRecord);
router.put("/:id", updateMentalHealthRecord);
router.delete("/:id", deleteMentalHealthRecord);

module.exports = router;