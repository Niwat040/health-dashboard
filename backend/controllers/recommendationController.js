const mongoose = require("mongoose");

const Assessment = require("../models/Assessment");
const Recommendation = require("../models/Recommendation");

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

const CATEGORIES = [
  "medication",
  "lifestyle",
  "diet",
  "exercise",
  "follow-up",
  "other"
];

const STATUSES = ["active", "archived"];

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

// GET: แพทย์ดูคำแนะนำของผู้ป่วยที่ตัวเองได้รับมอบหมาย
const getRecommendations = async (req, res) => {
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

    const recommendations = await Recommendation.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(parseLimit(req.query.limit))
      .lean();

    return res.status(200).json({
      count: recommendations.length,
      recommendations
    });
  } catch (error) {
    console.error("Get recommendations failed:", error.message);
    console.error("Get recommendations stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get recommendations"
    });
  }
};

// POST: แพทย์สร้างคำแนะนำให้ผู้ป่วยที่ตัวเองดูแล
const createRecommendation = async (req, res) => {
  try {
    const { title, detail, category, assessment } = req.body || {};

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof detail !== "string" ||
      !detail.trim()
    ) {
      return res.status(400).json({
        message: "title and detail are required"
      });
    }

    let parsedCategory = "other";

    if (category !== undefined) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          message: "Invalid category"
        });
      }

      parsedCategory = category;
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

    const recommendation = await Recommendation.create({
      patient: req.params.patientId,
      doctor: req.user._id,
      title: title.trim(),
      detail: detail.trim(),
      category: parsedCategory,
      assessment: parsedAssessment
    });

    return res.status(201).json(recommendation);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid recommendation data"
      });
    }

    console.error("Create recommendation failed:", error.message);
    console.error("Create recommendation stack:", error.stack);
    return res.status(500).json({
      message: "Unable to create recommendation"
    });
  }
};

// PATCH: แก้ไขคำแนะนำของตัวเอง
const updateRecommendation = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid recommendation id"
      });
    }

    const {
      title,
      detail,
      category,
      status,
      assessment
    } = req.body || {};

    const allowedUpdates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Invalid title"
        });
      }

      allowedUpdates.title = title.trim();
    }

    if (detail !== undefined) {
      if (typeof detail !== "string" || !detail.trim()) {
        return res.status(400).json({
          message: "Invalid detail"
        });
      }

      allowedUpdates.detail = detail.trim();
    }

    if (category !== undefined) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          message: "Invalid category"
        });
      }

      allowedUpdates.category = category;
    }

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }

      allowedUpdates.status = status;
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

    const recommendation = await Recommendation.findOneAndUpdate(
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

    if (!recommendation) {
      return res.status(404).json({
        message: "Recommendation not found"
      });
    }

    return res.status(200).json(recommendation);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid recommendation data"
      });
    }

    console.error("Update recommendation failed:", error.message);
    console.error("Update recommendation stack:", error.stack);
    return res.status(500).json({
      message: "Unable to update recommendation"
    });
  }
};

// DELETE: ลบคำแนะนำของตัวเองเท่านั้น
const deleteRecommendation = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid recommendation id"
      });
    }

    const recommendation = await Recommendation.findOneAndDelete({
      _id: req.params.id,
      patient: req.params.patientId,
      doctor: req.user._id
    });

    if (!recommendation) {
      return res.status(404).json({
        message: "Recommendation not found"
      });
    }

    return res.status(200).json({
      message: "Recommendation deleted successfully"
    });
  } catch (error) {
    console.error("Delete recommendation failed:", error.message);
    console.error("Delete recommendation stack:", error.stack);
    return res.status(500).json({
      message: "Unable to delete recommendation"
    });
  }
};

// GET: ผู้ป่วยอ่านคำแนะนำของตัวเอง (ค่าเริ่มต้นเฉพาะ active)
const getMyRecommendations = async (req, res) => {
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
      filter.status = "active";
    }

    const recommendations = await Recommendation.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(parseLimit(req.query.limit))
      .populate("doctor", "name")
      .lean();

    return res.status(200).json({
      count: recommendations.length,
      recommendations
    });
  } catch (error) {
    console.error("Get my recommendations failed:", error.message);
    console.error("Get my recommendations stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get recommendations"
    });
  }
};

module.exports = {
  getRecommendations,
  createRecommendation,
  updateRecommendation,
  deleteRecommendation,
  getMyRecommendations
};
