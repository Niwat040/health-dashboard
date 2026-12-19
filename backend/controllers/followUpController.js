const mongoose = require("mongoose");

const Assessment = require("../models/Assessment");
const FollowUp = require("../models/FollowUp");

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

const STATUSES = ["pending", "completed", "cancelled"];

const isValidId = (value) => mongoose.isValidObjectId(value);

const parseLimit = (value) => {
  let limit = Number(value || DEFAULT_LIMIT);

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    limit = DEFAULT_LIMIT;
  }

  return limit;
};

// assessment ที่อ้างถึงต้องเป็นของผู้ป่วยรายนี้และสร้างโดยแพทย์คนนี้
const isValidAssessmentRef = async (assessmentId, patientId, doctorId) => {
  if (!isValidId(assessmentId)) {
    return false;
  }

  const exists = await Assessment.exists({
    _id: assessmentId,
    patient: patientId,
    doctor: doctorId
  });

  return Boolean(exists);
};

// GET: แพทย์ดูรายการติดตามของผู้ป่วยที่ตัวเองได้รับมอบหมาย
const getFollowUps = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {
      patient: req.params.patientId,
      doctor: req.user._id
    };

    if (status && status !== "all") {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Invalid status filter"
        });
      }

      filter.status = status;
    }

    const followUps = await FollowUp.find(filter)
      .sort({ dueDate: 1, _id: 1 })
      .limit(parseLimit(req.query.limit))
      .lean();

    return res.status(200).json({
      count: followUps.length,
      followUps
    });
  } catch (error) {
    console.error("Get follow-ups failed:", error.message);
    console.error("Get follow-ups stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get follow-ups"
    });
  }
};

// POST: แพทย์สร้างนัดติดตามให้ผู้ป่วยที่ตัวเองดูแล
const createFollowUp = async (req, res) => {
  try {
    const { dueDate, note, assessment } = req.body || {};

    if (dueDate === undefined || dueDate === null) {
      return res.status(400).json({
        message: "dueDate is required"
      });
    }

    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        message: "Invalid dueDate"
      });
    }

    if (note !== undefined && typeof note !== "string") {
      return res.status(400).json({
        message: "Invalid note"
      });
    }

    let parsedAssessment = null;

    if (assessment !== undefined && assessment !== null) {
      const validAssessment = await isValidAssessmentRef(
        assessment,
        req.params.patientId,
        req.user._id
      );

      if (!validAssessment) {
        return res.status(400).json({
          message: "Invalid assessment reference"
        });
      }

      parsedAssessment = assessment;
    }

    const followUp = await FollowUp.create({
      patient: req.params.patientId,
      doctor: req.user._id,
      dueDate: parsedDueDate,
      note: note === undefined ? "" : note.trim(),
      assessment: parsedAssessment
    });

    return res.status(201).json(followUp);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid follow-up data"
      });
    }

    console.error("Create follow-up failed:", error.message);
    console.error("Create follow-up stack:", error.stack);
    return res.status(500).json({
      message: "Unable to create follow-up"
    });
  }
};

// PATCH: แพทย์แก้ไข/ปิดรายการติดตามของตัวเอง
const updateFollowUp = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid follow-up id"
      });
    }

    const { dueDate, note, status, assessment } = req.body || {};
    const allowedUpdates = {};

    if (dueDate !== undefined) {
      const parsedDueDate = new Date(dueDate);

      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          message: "Invalid dueDate"
        });
      }

      allowedUpdates.dueDate = parsedDueDate;
    }

    if (note !== undefined) {
      if (typeof note !== "string") {
        return res.status(400).json({
          message: "Invalid note"
        });
      }

      allowedUpdates.note = note.trim();
    }

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }

      allowedUpdates.status = status;
      allowedUpdates.completedAt = status === "completed" ? new Date() : null;
    }

    if (assessment !== undefined) {
      if (assessment === null) {
        allowedUpdates.assessment = null;
      } else {
        const validAssessment = await isValidAssessmentRef(
          assessment,
          req.params.patientId,
          req.user._id
        );

        if (!validAssessment) {
          return res.status(400).json({
            message: "Invalid assessment reference"
          });
        }

        allowedUpdates.assessment = assessment;
      }
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update"
      });
    }

    const followUp = await FollowUp.findOneAndUpdate(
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

    if (!followUp) {
      return res.status(404).json({
        message: "Follow-up not found"
      });
    }

    return res.status(200).json(followUp);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid follow-up data"
      });
    }

    console.error("Update follow-up failed:", error.message);
    console.error("Update follow-up stack:", error.stack);
    return res.status(500).json({
      message: "Unable to update follow-up"
    });
  }
};

// DELETE: ลบรายการติดตามของตัวเองเท่านั้น
const deleteFollowUp = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid follow-up id"
      });
    }

    const followUp = await FollowUp.findOneAndDelete({
      _id: req.params.id,
      patient: req.params.patientId,
      doctor: req.user._id
    });

    if (!followUp) {
      return res.status(404).json({
        message: "Follow-up not found"
      });
    }

    return res.status(200).json({
      message: "Follow-up deleted successfully"
    });
  } catch (error) {
    console.error("Delete follow-up failed:", error.message);
    console.error("Delete follow-up stack:", error.stack);
    return res.status(500).json({
      message: "Unable to delete follow-up"
    });
  }
};

// GET: ผู้ป่วยอ่านรายการติดตามของตัวเอง (ค่าเริ่มต้นเฉพาะ pending)
const getMyFollowUps = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {
      patient: req.user._id
    };

    if (status === "all") {
      // ไม่กรองสถานะ
    } else if (status && STATUSES.includes(status)) {
      filter.status = status;
    } else if (status) {
      return res.status(400).json({
        message: "Invalid status filter"
      });
    } else {
      filter.status = "pending";
    }

    const followUps = await FollowUp.find(filter)
      .sort({ dueDate: 1, _id: 1 })
      .limit(parseLimit(req.query.limit))
      .populate("doctor", "name")
      .lean();

    return res.status(200).json({
      count: followUps.length,
      followUps
    });
  } catch (error) {
    console.error("Get my follow-ups failed:", error.message);
    console.error("Get my follow-ups stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get follow-ups"
    });
  }
};

module.exports = {
  getFollowUps,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
  getMyFollowUps
};
