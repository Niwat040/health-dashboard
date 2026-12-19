const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // snapshot ของการมอบหมายที่ยัง active ตอนสร้างบันทึก
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorPatientAssignment",
      required: true
    },

    visitDate: {
      type: Date,
      default: Date.now
    },

    chiefComplaint: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },

    diagnosis: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    plan: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

assessmentSchema.index({ patient: 1, visitDate: -1 });
assessmentSchema.index({ doctor: 1, visitDate: -1 });

module.exports = mongoose.model("Assessment", assessmentSchema);
