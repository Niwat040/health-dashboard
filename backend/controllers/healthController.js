const HealthRecord = require("../models/HealthRecord");

// GET: ดึงข้อมูลสุขภาพเฉพาะเจ้าของบัญชี
const getHealthRecords = async (req, res) => {
  try {
    const records = await HealthRecord.find({
      user: req.user._id
    }).sort({ date: 1 });

    return res.status(200).json(records);
  } catch (error) {
    console.error("Get health records error:", error.message);
    return res.status(500).json({
      message: "Unable to retrieve health records"
    });
  }
};

// POST: สร้างข้อมูลสุขภาพโดยผูกกับบัญชีที่เข้าสู่ระบบ
const createHealthRecord = async (req, res) => {
  try {
    const {
      date,
      weight,
      bmi,
      bloodPressure,
      systolicBP,
      diastolicBP,
      bloodSugar,
      bloodSugarType,
      heartRate
    } = req.body;

    // ต้องมีค่าความดันแบบเดิม หรือมีค่าตัวบนและตัวล่างครบ
    const hasLegacyBP =
      bloodPressure !== undefined &&
      bloodPressure !== null &&
      bloodPressure !== "";

    const hasSystolicBP =
      systolicBP !== undefined &&
      systolicBP !== null &&
      systolicBP !== "";

    const hasDiastolicBP =
      diastolicBP !== undefined &&
      diastolicBP !== null &&
      diastolicBP !== "";

    if (!hasLegacyBP && !(hasSystolicBP && hasDiastolicBP)) {
      return res.status(400).json({
        message:
          "Provide bloodPressure or both systolicBP and diastolicBP"
      });
    }

    // ถ้าส่งค่าความดันแบบใหม่มา ต้องส่งมาทั้งคู่
    if (hasSystolicBP !== hasDiastolicBP) {
      return res.status(400).json({
        message: "Both systolicBP and diastolicBP are required together"
      });
    }

    // ตรวจสอบค่าความดันแบบแยกก่อนบันทึก
    if (
      hasSystolicBP &&
      hasDiastolicBP &&
      Number(systolicBP) <= Number(diastolicBP)
    ) {
      return res.status(400).json({
        message: "systolicBP must be greater than diastolicBP"
      });
    }

    const record = await HealthRecord.create({
      user: req.user._id,
      date,
      weight,
      bmi,
      ...(hasLegacyBP ? { bloodPressure } : {}),
      ...(hasSystolicBP ? { systolicBP } : {}),
      ...(hasDiastolicBP ? { diastolicBP } : {}),
      bloodSugar,
      ...(bloodSugarType ? { bloodSugarType } : {}),
      heartRate
    });

    return res.status(201).json(record);
  } catch (error) {
    console.error("Create health record error:", error.message);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid health record data"
      });
    }

    return res.status(500).json({
      message: "Unable to create health record"
    });
  }
};

// PUT: แก้ไขเฉพาะข้อมูลของเจ้าของบัญชี
const updateHealthRecord = async (req, res) => {
  try {
    const {
      date,
      weight,
      bmi,
      bloodPressure,
      systolicBP,
      diastolicBP,
      bloodSugar,
      bloodSugarType,
      heartRate
    } = req.body;

    const allowedUpdates = {};

    if (date !== undefined) allowedUpdates.date = date;
    if (weight !== undefined) allowedUpdates.weight = weight;
    if (bmi !== undefined) allowedUpdates.bmi = bmi;

    if (bloodPressure !== undefined) {
      allowedUpdates.bloodPressure = bloodPressure;
    }

    if (systolicBP !== undefined) {
      allowedUpdates.systolicBP = systolicBP;
    }

    if (diastolicBP !== undefined) {
      allowedUpdates.diastolicBP = diastolicBP;
    }

    if (bloodSugar !== undefined) {
      allowedUpdates.bloodSugar = bloodSugar;
    }

    if (bloodSugarType !== undefined) {
      allowedUpdates.bloodSugarType = bloodSugarType;
    }

    if (heartRate !== undefined) {
      allowedUpdates.heartRate = heartRate;
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update"
      });
    }

    // อ่านข้อมูลเดิมของผู้ใช้ก่อน เพื่อตรวจสอบค่าที่อาจส่งมาเพียงบางฟิลด์
    const existingRecord = await HealthRecord.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!existingRecord) {
      return res.status(404).json({
        message: "Health record not found"
      });
    }

    const nextSystolic =
      allowedUpdates.systolicBP !== undefined
        ? allowedUpdates.systolicBP
        : existingRecord.systolicBP;

    const nextDiastolic =
      allowedUpdates.diastolicBP !== undefined
        ? allowedUpdates.diastolicBP
        : existingRecord.diastolicBP;

    const hasNextSystolic =
      nextSystolic !== undefined && nextSystolic !== null;

    const hasNextDiastolic =
      nextDiastolic !== undefined && nextDiastolic !== null;

    if (hasNextSystolic !== hasNextDiastolic) {
      return res.status(400).json({
        message: "Both systolicBP and diastolicBP are required together"
      });
    }

    if (
      hasNextSystolic &&
      hasNextDiastolic &&
      Number(nextSystolic) <= Number(nextDiastolic)
    ) {
      return res.status(400).json({
        message: "systolicBP must be greater than diastolicBP"
      });
    }

    const record = await HealthRecord.findOneAndUpdate(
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
        message: "Health record not found"
      });
    }

    return res.status(200).json(record);
  } catch (error) {
    console.error("Update health record error:", error.message);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid health record data"
      });
    }

    return res.status(500).json({
      message: "Unable to update health record"
    });
  }
};

// DELETE: ลบข้อมูลเฉพาะของเจ้าของบัญชี
const deleteHealthRecord = async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!record) {
      return res.status(404).json({
        message: "Health record not found"
      });
    }

    return res.status(200).json({
      message: "Health record deleted"
    });
  } catch (error) {
    console.error("Delete health record error:", error.message);
    return res.status(500).json({
      message: "Unable to delete health record"
    });
  }
};

// GET: แพทย์อ่านข้อมูลสุขภาพของผู้ป่วยที่ได้รับมอบหมาย (อ่านเท่านั้น)
// ต้องผ่าน protect + requireApprovedDoctor + requireAssignedPatient มาก่อน
// ใช้ Schema เดิม ไม่เพิ่มฟิลด์
const getPatientHealthRecords = async (req, res) => {
  try {
    const { patientId } = req.params;

    const limitParam = Number(req.query.limit);
    const limit =
      Number.isInteger(limitParam) && limitParam > 0
        ? Math.min(limitParam, 500)
        : 100;

    const records = await HealthRecord.find({ user: patientId })
      .sort({ date: 1 })
      .limit(limit)
      .select(
        "date weight bmi bloodPressure systolicBP diastolicBP bloodSugar bloodSugarType heartRate"
      )
      .lean();

    return res.status(200).json({
      patientId,
      count: records.length,
      limit,
      records
    });
  } catch (error) {
    console.error("Get patient health records error:", error.message);
    return res.status(500).json({
      message: "Unable to retrieve patient health records"
    });
  }
};

module.exports = {
  getHealthRecords,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  getPatientHealthRecords
};