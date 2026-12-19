const mongoose = require("mongoose");
const MentalHealth = require("../models/MentalHealth");

// GET: ดึงข้อมูลสุขภาพจิตของผู้ใช้ที่เข้าสู่ระบบ
const getMentalHealthRecords = async (req, res) => {
  try {
    const records = await MentalHealth.find({
      user: req.user._id
    }).sort({ date: -1 });

    return res.status(200).json(records);
  } catch (error) {
    console.error("Get mental health records failed:", error);
    return res.status(500).json({
      message: "Unable to retrieve mental health records"
    });
  }
};

// POST: สร้างข้อมูลสุขภาพจิต
const createMentalHealthRecord = async (req, res) => {
  try {
    const { date, phq9, st5, mood } = req.body || {};

    if (
      typeof date !== "string" || !date.trim() ||
      typeof mood !== "string" || !mood.trim()
    ) {
      return res.status(400).json({
        message: "Date and mood are required"
      });
    }

    if (
      typeof phq9 !== "number" ||
      !Number.isFinite(phq9) ||
      phq9 < 0 || phq9 > 27 ||
      !Number.isInteger(phq9)
    ) {
      return res.status(400).json({
        message: "PHQ-9 score must be an integer between 0 and 27"
      });
    }

    if (
      typeof st5 !== "number" ||
      !Number.isFinite(st5) ||
      st5 < 0 || st5 > 15 ||
      !Number.isInteger(st5)
    ) {
      return res.status(400).json({
        message: "ST-5 score must be an integer between 0 and 15"
      });
    }

    const record = await MentalHealth.create({
      date: date.trim(),
      phq9,
      st5,
      mood: mood.trim(),
      user: req.user._id
    });

    return res.status(201).json(record);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid mental health data"
      });
    }

    console.error("Create mental health record failed:", error);
    return res.status(500).json({
      message: "Unable to create mental health record"
    });
  }
};

// PUT: แก้ไขข้อมูลของเจ้าของรายการเท่านั้น
const updateMentalHealthRecord = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid mental health record ID"
      });
    }

    const { date, phq9, st5, mood } = req.body || {};
    const allowedUpdates = {};

    if (date !== undefined) {
      if (typeof date !== "string" || !date.trim()) {
        return res.status(400).json({
          message: "Invalid date"
        });
      }
      allowedUpdates.date = date.trim();
    }

    if (phq9 !== undefined) {
      if (
        typeof phq9 !== "number" ||
        !Number.isFinite(phq9) ||
        !Number.isInteger(phq9) ||
        phq9 < 0 || phq9 > 27
      ) {
        return res.status(400).json({
          message: "PHQ-9 score must be an integer between 0 and 27"
        });
      }
      allowedUpdates.phq9 = phq9;
    }

    if (st5 !== undefined) {
      if (
        typeof st5 !== "number" ||
        !Number.isFinite(st5) ||
        !Number.isInteger(st5) ||
        st5 < 0 || st5 > 15
      ) {
        return res.status(400).json({
          message: "ST-5 score must be an integer between 0 and 15"
        });
      }
      allowedUpdates.st5 = st5;
    }

    if (mood !== undefined) {
      if (typeof mood !== "string" || !mood.trim()) {
        return res.status(400).json({
          message: "Invalid mood"
        });
      }
      allowedUpdates.mood = mood.trim();
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update"
      });
    }

    const record = await MentalHealth.findOneAndUpdate(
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

    if (!record) {
      return res.status(404).json({
        message: "Mental health record not found"
      });
    }

    return res.status(200).json(record);
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid mental health data"
      });
    }

    console.error("Update mental health record failed:", error);
    return res.status(500).json({
      message: "Unable to update mental health record"
    });
  }
};

// DELETE: ลบข้อมูลของเจ้าของรายการเท่านั้น
const deleteMentalHealthRecord = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid mental health record ID"
      });
    }

    const record = await MentalHealth.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!record) {
      return res.status(404).json({
        message: "Mental health record not found"
      });
    }

    return res.status(200).json({
      message: "Mental health record deleted successfully"
    });
  } catch (error) {
    console.error("Delete mental health record failed:", error);
    return res.status(500).json({
      message: "Unable to delete mental health record"
    });
  }
};

// GET: แพทย์อ่านข้อมูลสุขภาพจิตของผู้ป่วยที่ได้รับมอบหมาย (อ่านเท่านั้น)
// ต้องผ่าน protect + requireApprovedDoctor + requireAssignedPatient มาก่อน
// ใช้ Schema เดิม ไม่เพิ่มฟิลด์
const getPatientMentalHealthRecords = async (req, res) => {
  try {
    const { patientId } = req.params;

    const limitParam = Number(req.query.limit);
    const limit =
      Number.isInteger(limitParam) && limitParam > 0
        ? Math.min(limitParam, 500)
        : 100;

    const records = await MentalHealth.find({ user: patientId })
      .sort({ date: -1, createdAt: -1 })
      .limit(limit)
      .select("date phq9 st5 mood createdAt")
      .lean();

    return res.status(200).json({
      patientId,
      count: records.length,
      limit,
      records
    });
  } catch (error) {
    console.error("Get patient mental health records failed:", error);
    return res.status(500).json({
      message: "Unable to retrieve patient mental health records"
    });
  }
};

module.exports = {
  getMentalHealthRecords,
  createMentalHealthRecord,
  updateMentalHealthRecord,
  deleteMentalHealthRecord,
  getPatientMentalHealthRecords
};