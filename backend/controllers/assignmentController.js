const mongoose = require("mongoose");

const DoctorPatientAssignment = require("../models/DoctorPatientAssignment");
const User = require("../models/User");

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

const isValidId = (value) => mongoose.isValidObjectId(value);

// GET: ผู้ดูแลระบบดูรายการมอบหมาย (ค่าเริ่มต้น = ทั้งหมด, เรียงใหม่สุดก่อน)
const listAssignments = async (req, res) => {
  try {
    const { status, doctorId, patientId } = req.query;
    const filter = {};

    if (status && status !== "all") {
      if (!["active", "ended"].includes(status)) {
        return res.status(400).json({
          message: "Invalid status filter"
        });
      }

      filter.status = status;
    }

    if (doctorId) {
      if (!isValidId(doctorId)) {
        return res.status(400).json({
          message: "Invalid doctor id"
        });
      }

      filter.doctor = doctorId;
    }

    if (patientId) {
      if (!isValidId(patientId)) {
        return res.status(400).json({
          message: "Invalid patient id"
        });
      }

      filter.patient = patientId;
    }

    let limit = Number(req.query.limit || DEFAULT_LIMIT);

    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      limit = DEFAULT_LIMIT;
    }

    const assignments = await DoctorPatientAssignment.find(filter)
      .sort({ assignedAt: -1, _id: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      count: assignments.length,
      assignments
    });
  } catch (error) {
    console.error("List assignments failed:", error.message);
    console.error("List assignments stack:", error.stack);
    return res.status(500).json({
      message: "Unable to list assignments"
    });
  }
};

// POST: ผู้ดูแลระบบมอบหมายแพทย์ให้ผู้ป่วย (active ได้ครั้งละ 1 คนตาม D3)
const assignPatient = async (req, res) => {
  try {
    const { doctorId, patientId, note } = req.body || {};

    if (!doctorId || !patientId) {
      return res.status(400).json({
        message: "doctorId and patientId are required"
      });
    }

    if (!isValidId(doctorId) || !isValidId(patientId)) {
      return res.status(400).json({
        message: "Invalid doctor or patient id"
      });
    }

    if (note !== undefined && typeof note !== "string") {
      return res.status(400).json({
        message: "Invalid note"
      });
    }

    const doctor = await User.findById(doctorId).select(
      "role doctorStatus name"
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    if (doctor.role !== "doctor" || doctor.doctorStatus !== "approved") {
      return res.status(409).json({
        message: "Doctor is not an approved doctor account"
      });
    }

    const patient = await User.findById(patientId).select("role name");

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    if (patient.role !== "user") {
      return res.status(400).json({
        message: "Patient account required"
      });
    }

    const activeAssignment = await DoctorPatientAssignment.findOne({
      patient: patientId,
      status: "active"
    }).select("_id");

    if (activeAssignment) {
      return res.status(409).json({
        message: "Patient already has an active assignment"
      });
    }

    const assignment = await DoctorPatientAssignment.create({
      doctor: doctorId,
      patient: patientId,
      assignedBy: req.user._id,
      note: note || ""
    });

    return res.status(201).json(assignment);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Patient already has an active assignment"
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid assignment data"
      });
    }

    console.error("Assign patient failed:", error.message);
    console.error("Assign patient stack:", error.stack);
    return res.status(500).json({
      message: "Unable to assign patient"
    });
  }
};

// PATCH: ผู้ดูแลระบบสิ้นสุดการมอบหมาย (ไม่ลบประวัติ)
const endAssignment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        message: "Assignment not found"
      });
    }

    const assignment = await DoctorPatientAssignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found"
      });
    }

    if (assignment.status !== "active") {
      return res.status(409).json({
        message: "Assignment is already ended"
      });
    }

    assignment.status = "ended";
    assignment.endedAt = new Date();
    await assignment.save();

    return res.status(200).json(assignment);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid assignment data"
      });
    }

    console.error("End assignment failed:", error.message);
    console.error("End assignment stack:", error.stack);
    return res.status(500).json({
      message: "Unable to end assignment"
    });
  }
};

module.exports = {
  listAssignments,
  assignPatient,
  endAssignment
};
