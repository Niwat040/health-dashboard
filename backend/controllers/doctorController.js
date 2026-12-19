const DoctorPatientAssignment = require("../models/DoctorPatientAssignment");
const User = require("../models/User");

// GET: แพทย์เห็นเฉพาะผู้ป่วยที่ตัวเองได้รับมอบหมายและยัง active
// คืนเฉพาะ id, name และวันที่มอบหมาย (ไม่ส่ง email หรือข้อมูลสุขภาพ)
const getMyPatients = async (req, res) => {
  try {
    const assignments = await DoctorPatientAssignment.find({
      doctor: req.user._id,
      status: "active"
    })
      .sort({ assignedAt: -1, _id: -1 })
      .lean();

    const patientIds = assignments.map((assignment) => assignment.patient);

    const patients = await User.find({ _id: { $in: patientIds } })
      .select("name")
      .lean();

    const nameById = new Map(
      patients.map((patient) => [String(patient._id), patient.name])
    );

    const result = assignments
      .filter((assignment) => nameById.has(String(assignment.patient)))
      .map((assignment) => ({
        patientId: String(assignment.patient),
        name: nameById.get(String(assignment.patient)),
        assignedAt: assignment.assignedAt
      }));

    return res.status(200).json({
      count: result.length,
      patients: result
    });
  } catch (error) {
    console.error("Get doctor patients failed:", error.message);
    console.error("Get doctor patients stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get patients"
    });
  }
};

module.exports = {
  getMyPatients
};
