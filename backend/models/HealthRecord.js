const mongoose = require("mongoose");

const healthRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    weight: {
      type: Number,
      required: true,
      min: 1
    },

    bmi: {
      type: Number,
      required: true,
      min: 1
    },

    // ข้อมูลความดันแบบเดิม เก็บไว้เพื่อรองรับข้อมูลเก่า
    // ไม่ใช้ค่านี้เพียงค่าเดียวจัดระดับความดัน
    bloodPressure: {
      type: Number,
      min: 1
    },

    // ความดันโลหิตแบบแยกค่าตัวบนและตัวล่าง
    systolicBP: {
      type: Number,
      min: 1
    },

    diastolicBP: {
      type: Number,
      min: 1
    },

    // ค่าน้ำตาลในเลือด
    bloodSugar: {
      type: Number,
      required: true,
      min: 0
    },

    // ชนิดการตรวจ ไม่กำหนดค่าเริ่มต้นเป็น FBS
    // เพื่อไม่ให้ตีความข้อมูลเก่าว่าเป็น FBS โดยอัตโนมัติ
    bloodSugarType: {
      type: String,
      enum: ["FBS", "RBS", "PPBS", "HbA1c"]
    },

    heartRate: {
      type: Number,
      required: true,
      min: 1
    }
  },
  {
    timestamps: true
  }
);

const HealthRecord = mongoose.model(
  "HealthRecord",
  healthRecordSchema
);

module.exports = HealthRecord;