const express = require("express");

const {
    getAppointments,
    createAppointment,
    updateAppointment,
    deleteAppointment
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/rbacMiddleware");
const patientOnly = requireRole("user");
const router = express.Router();

router.get("/", protect, patientOnly, getAppointments);

router.post("/", protect, patientOnly, createAppointment);

router.put("/:id", protect, patientOnly, updateAppointment);

router.delete("/:id", protect, patientOnly, deleteAppointment);

module.exports = router;