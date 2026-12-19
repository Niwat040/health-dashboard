const mongoose = require("mongoose");
const User = require("../models/User");

const MAX_LICENSE_LENGTH = 50;
const MAX_SPECIALTY_LENGTH = 100;
const MAX_HOSPITAL_LENGTH = 200;
const MAX_NOTE_LENGTH = 1000;
const MAX_LIST_LIMIT = 200;

const ALLOWED_STATUS_FILTERS = ["pending", "approved", "rejected", "all"];

// ส่งกลับเฉพาะข้อมูลที่ UI ต้องใช้ (ไม่มี password)
const sanitizeApplicant = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  doctorStatus: user.doctorStatus,
  doctorApplication: user.doctorApplication,
  doctorReview: user.doctorReview
});

const normalizeText = (value) => {
  return typeof value === "string" ? value.trim() : "";
};

// POST: ผู้ป่วยส่งใบสมัครเป็นแพทย์
const submitDoctorApplication = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // กันกรณี role ถูกเปลี่ยนหลังผ่าน middleware
    if (user.role !== "user") {
      return res.status(409).json({
        message: "Only patient accounts can apply as a doctor"
      });
    }

    if (user.doctorStatus === "pending") {
      return res.status(409).json({
        message: "Doctor application is already pending review"
      });
    }

    if (user.doctorStatus === "approved") {
      return res.status(409).json({
        message: "Doctor account is already approved"
      });
    }

    const body = req.body || {};

    const licenseNumber = normalizeText(body.licenseNumber);
    const specialty = normalizeText(body.specialty);
    const hospital = normalizeText(body.hospital);
    const note = normalizeText(body.note);

    if (!licenseNumber) {
      return res.status(400).json({
        message: "Please provide a medical license number"
      });
    }

    if (licenseNumber.length > MAX_LICENSE_LENGTH) {
      return res.status(400).json({
        message: `License number must be at most ${MAX_LICENSE_LENGTH} characters`
      });
    }

    if (specialty.length > MAX_SPECIALTY_LENGTH) {
      return res.status(400).json({
        message: `Specialty must be at most ${MAX_SPECIALTY_LENGTH} characters`
      });
    }

    if (hospital.length > MAX_HOSPITAL_LENGTH) {
      return res.status(400).json({
        message: `Hospital must be at most ${MAX_HOSPITAL_LENGTH} characters`
      });
    }

    if (note.length > MAX_NOTE_LENGTH) {
      return res.status(400).json({
        message: `Note must be at most ${MAX_NOTE_LENGTH} characters`
      });
    }

    user.doctorStatus = "pending";
    user.doctorApplication = {
      licenseNumber,
      specialty: specialty || undefined,
      hospital: hospital || undefined,
      note: note || undefined,
      submittedAt: new Date()
    };

    // ล้างผลการตรวจครั้งก่อน (กรณีเคยถูกปฏิเสธแล้วสมัครใหม่)
    user.doctorReview = undefined;

    await user.save();

    return res.status(201).json({
      message: "Doctor application submitted",
      user: sanitizeApplicant(user)
    });
  } catch (error) {
    console.error("Submit doctor application error:", error.message);
    console.error("Submit doctor application stack:", error.stack || error);

    return res.status(500).json({
      message: "Unable to submit doctor application"
    });
  }
};

// GET: ผู้ดูแลระบบดูรายการใบสมัคร (ค่าเริ่มต้น = pending)
const listDoctorApplications = async (req, res) => {
  try {
    const status = normalizeText(req.query.status).toLowerCase() || "pending";

    if (!ALLOWED_STATUS_FILTERS.includes(status)) {
      return res.status(400).json({
        message: `status must be one of: ${ALLOWED_STATUS_FILTERS.join(", ")}`
      });
    }

    // แสดงเฉพาะบัญชีที่เคยส่งใบสมัคร (มี submittedAt)
    const filter = {
      "doctorApplication.submittedAt": { $ne: null }
    };

    if (status !== "all") {
      filter.doctorStatus = status;
    }

    const applications = await User.find(filter)
      .select("name email role doctorStatus doctorApplication doctorReview")
      .sort({ "doctorApplication.submittedAt": 1 })
      .limit(MAX_LIST_LIMIT);

    return res.status(200).json(applications.map(sanitizeApplicant));
  } catch (error) {
    console.error("List doctor applications error:", error.message);
    console.error("List doctor applications stack:", error.stack || error);

    return res.status(500).json({
      message: "Unable to retrieve doctor applications"
    });
  }
};

// PATCH: ผู้ดูแลระบบอนุมัติ/ปฏิเสธใบสมัคร
const reviewDoctorApplication = async (req, res) => {
  try {
    const { userId } = req.params;
    const body = req.body || {};
    const decision = body.decision;
    const note = normalizeText(body.note);

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (decision !== "approved" && decision !== "rejected") {
      return res.status(400).json({
        message: "decision must be either approved or rejected"
      });
    }

    if (note.length > MAX_NOTE_LENGTH) {
      return res.status(400).json({
        message: `Review note must be at most ${MAX_NOTE_LENGTH} characters`
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (user._id.equals(req.user._id)) {
      return res.status(400).json({
        message: "You cannot review your own doctor application"
      });
    }

    if (user.role !== "user" || user.doctorStatus !== "pending") {
      return res.status(409).json({
        message: "No pending doctor application for this user"
      });
    }

    user.doctorStatus = decision;

    if (decision === "approved") {
      user.role = "doctor";
    }

    user.doctorReview = {
      reviewedBy: req.user._id,
      decision,
      note: note || undefined,
      reviewedAt: new Date()
    };

    await user.save();

    return res.status(200).json({
      message:
        decision === "approved"
          ? "Doctor application approved"
          : "Doctor application rejected",
      user: sanitizeApplicant(user)
    });
  } catch (error) {
    console.error("Review doctor application error:", error.message);
    console.error("Review doctor application stack:", error.stack || error);

    return res.status(500).json({
      message: "Unable to review doctor application"
    });
  }
};

module.exports = {
  submitDoctorApplication,
  listDoctorApplications,
  reviewDoctorApplication
};
