const mongoose = require("mongoose");
const MedicalHistory = require("../models/MedicalHistory");

// GET: ดึงประวัติการรักษาของผู้ใช้ที่เข้าสู่ระบบ
const getMedicalHistories = async (req, res) => {
  try {
    const histories = await MedicalHistory.find({
      user: req.user._id
    }).sort({ date: -1 });

    return res.status(200).json(histories);
  } catch (error) {
    console.error("Get medical histories failed:", error);
    return res.status(500).json({
      message: "Unable to retrieve medical histories"
    });
  }
};

// POST: สร้างประวัติการรักษา
const createMedicalHistory = async (req, res) => {
  try {
    const { date, disease, doctor, note } = req.body || {};

    if (
      typeof date !== "string" ||
      !date.trim() ||
      typeof disease !== "string" ||
      !disease.trim() ||
      typeof doctor !== "string" ||
      !doctor.trim()
    ) {
      return res.status(400).json({
        message: "Date, disease, and doctor are required"
      });
    }

    if (note !== undefined && typeof note !== "string") {
      return res.status(400).json({
        message: "Invalid note"
      });
    }

    const history = await MedicalHistory.create({
      date: date.trim(),
      disease: disease.trim(),
      doctor: doctor.trim(),
      note: note === undefined ? "" : note.trim(),
      user: req.user._id
    });

    return res.status(201).json(history);
  } catch (error) {
    if (error.name === "ValidationError" ||
        error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid medical history data"
      });
    }

    console.error("Create medical history failed:", error);
    return res.status(500).json({
      message: "Unable to create medical history"
    });
  }
};

// PUT: แก้ไขประวัติการรักษาของเจ้าของข้อมูลเท่านั้น
const updateMedicalHistory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid medical history ID"
      });
    }

    const { date, disease, doctor, note } = req.body || {};
    const allowedUpdates = {};

    if (date !== undefined) {
      if (typeof date !== "string" || !date.trim()) {
        return res.status(400).json({
          message: "Invalid date"
        });
      }
      allowedUpdates.date = date.trim();
    }

    if (disease !== undefined) {
      if (typeof disease !== "string" || !disease.trim()) {
        return res.status(400).json({
          message: "Invalid disease"
        });
      }
      allowedUpdates.disease = disease.trim();
    }

    if (doctor !== undefined) {
      if (typeof doctor !== "string" || !doctor.trim()) {
        return res.status(400).json({
          message: "Invalid doctor"
        });
      }
      allowedUpdates.doctor = doctor.trim();
    }

    if (note !== undefined) {
      if (typeof note !== "string") {
        return res.status(400).json({
          message: "Invalid note"
        });
      }
      allowedUpdates.note = note.trim();
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update"
      });
    }

    const history = await MedicalHistory.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      {
        $set: allowedUpdates
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!history) {
      return res.status(404).json({
        message: "Medical history not found"
      });
    }

    return res.status(200).json(history);
  } catch (error) {
    if (error.name === "ValidationError" ||
        error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid medical history data"
      });
    }

    console.error("Update medical history failed:", error);
    return res.status(500).json({
      message: "Unable to update medical history"
    });
  }
};

// DELETE: ลบประวัติการรักษาของเจ้าของข้อมูลเท่านั้น
const deleteMedicalHistory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid medical history ID"
      });
    }

    const history = await MedicalHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!history) {
      return res.status(404).json({
        message: "Medical history not found"
      });
    }

    return res.status(200).json({
      message: "Medical history deleted successfully"
    });
  } catch (error) {
    console.error("Delete medical history failed:", error);
    return res.status(500).json({
      message: "Unable to delete medical history"
    });
  }
};

module.exports = {
  getMedicalHistories,
  createMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory
};