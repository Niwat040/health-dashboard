const mongoose = require("mongoose");

const Assessment = require("../models/Assessment");

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

const isValidId = (value) => mongoose.isValidObjectId(value);

const parseLimit = (value) => {
  let limit = Number(value || DEFAULT_LIMIT);

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    limit = DEFAULT_LIMIT;
  }

  return limit;
};

// GET: แพทย์ดู assessment ของผู้ป่วยที่ตัวเองได้รับมอบหมาย (ต้องผ่าน requireAssignedPatient)
const getAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({
      patient: req.params.patientId,
      doctor: req.user._id
    })
      .sort({ visitDate: -1, _id: -1 })
      .limit(parseLimit(req.query.limit))
      .lean();

    return res.status(200).json({
      count: assessments.length,
      assessments
    });
  } catch (error) {
    console.error("Get assessments failed:", error.message);
    console.error("Get assessments stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get assessments"
    });
  }
};

// POST: แพทย์สร้าง assessment ให้ผู้ป่วยที่ตัวเองดูแล
const createAssessment = async (req, res) => {
  try {
    const {
      visitDate,
      chiefComplaint,
      diagnosis,
      plan
    } = req.body || {};

    if (
      typeof chiefComplaint !== "string" ||
      !chiefComplaint.trim() ||
      typeof diagnosis !== "string" ||
      !diagnosis.trim()
    ) {
      return res.status(400).json({
        message: "chiefComplaint and diagnosis are required"
      });
    }

    if (plan !== undefined && typeof plan !== "string") {
      return res.status(400).json({
        message: "Invalid plan"
      });
    }

    let parsedVisitDate = new Date();

    if (visitDate !== undefined) {
      parsedVisitDate = new Date(visitDate);

      if (Number.isNaN(parsedVisitDate.getTime())) {
        return res.status(400).json({
          message: "Invalid visitDate"
        });
      }
    }

    const assessment = await Assessment.create({
      patient: req.params.patientId,
      doctor: req.user._id,
      assignment: req.assignment._id,
      visitDate: parsedVisitDate,
      chiefComplaint: chiefComplaint.trim(),
      diagnosis: diagnosis.trim(),
      plan: plan === undefined ? "" : plan.trim()
    });

    return res.status(201).json(assessment);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid assessment data"
      });
    }

    console.error("Create assessment failed:", error.message);
    console.error("Create assessment stack:", error.stack);
    return res.status(500).json({
      message: "Unable to create assessment"
    });
  }
};

// PATCH: แก้ไข assessment ที่ตัวเองสร้าง (ต้องยังได้รับมอบหมายอยู่)
const updateAssessment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid assessment id"
      });
    }

    const { visitDate, chiefComplaint, diagnosis, plan } = req.body || {};
    const allowedUpdates = {};

    if (visitDate !== undefined) {
      const parsedVisitDate = new Date(visitDate);

      if (Number.isNaN(parsedVisitDate.getTime())) {
        return res.status(400).json({
          message: "Invalid visitDate"
        });
      }

      allowedUpdates.visitDate = parsedVisitDate;
    }

    if (chiefComplaint !== undefined) {
      if (
        typeof chiefComplaint !== "string" ||
        !chiefComplaint.trim()
      ) {
        return res.status(400).json({
          message: "Invalid chiefComplaint"
        });
      }

      allowedUpdates.chiefComplaint = chiefComplaint.trim();
    }

    if (diagnosis !== undefined) {
      if (typeof diagnosis !== "string" || !diagnosis.trim()) {
        return res.status(400).json({
          message: "Invalid diagnosis"
        });
      }

      allowedUpdates.diagnosis = diagnosis.trim();
    }

    if (plan !== undefined) {
      if (typeof plan !== "string") {
        return res.status(400).json({
          message: "Invalid plan"
        });
      }

      allowedUpdates.plan = plan.trim();
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update"
      });
    }

    const assessment = await Assessment.findOneAndUpdate(
      {
        _id: req.params.id,
        patient: req.params.patientId,
        doctor: req.user._id
      },
      {
        $set: allowedUpdates
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!assessment) {
      return res.status(404).json({
        message: "Assessment not found"
      });
    }

    return res.status(200).json(assessment);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid assessment data"
      });
    }

    console.error("Update assessment failed:", error.message);
    console.error("Update assessment stack:", error.stack);
    return res.status(500).json({
      message: "Unable to update assessment"
    });
  }
};

// DELETE: ลบ assessment ของตัวเองเท่านั้น
const deleteAssessment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid assessment id"
      });
    }

    const assessment = await Assessment.findOneAndDelete({
      _id: req.params.id,
      patient: req.params.patientId,
      doctor: req.user._id
    });

    if (!assessment) {
      return res.status(404).json({
        message: "Assessment not found"
      });
    }

    return res.status(200).json({
      message: "Assessment deleted successfully"
    });
  } catch (error) {
    console.error("Delete assessment failed:", error.message);
    console.error("Delete assessment stack:", error.stack);
    return res.status(500).json({
      message: "Unable to delete assessment"
    });
  }
};

module.exports = {
  getAssessments,
  createAssessment,
  updateAssessment,
  deleteAssessment
};
