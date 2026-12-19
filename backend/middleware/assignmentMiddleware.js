const mongoose = require("mongoose");

const DoctorPatientAssignment = require("../models/DoctorPatientAssignment");

// ต้องใช้ต่อจาก protect + requireApprovedDoctor เท่านั้น
// ตรวจ assignment active ของคู่ (แพทย์คนนี้, ผู้ป่วยใน params) ก่อนให้เข้าถึงข้อมูลผู้ป่วย — กัน IDOR
const requireAssignedPatient = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    if (!patientId || !mongoose.isValidObjectId(patientId)) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    const assignment = await DoctorPatientAssignment.findOne({
      doctor: req.user._id,
      patient: patientId,
      status: "active"
    })
      .select("_id patient assignedAt")
      .lean();

    if (!assignment) {
      return res.status(403).json({
        message: "Forbidden: patient not assigned to this doctor"
      });
    }

    req.assignment = assignment;

    next();
  } catch (error) {
    console.error("Assignment check failed:", error.message);
    console.error("Assignment check stack:", error.stack);
    return res.status(500).json({
      message: "Unable to verify patient assignment"
    });
  }
};

module.exports = { requireAssignedPatient };
