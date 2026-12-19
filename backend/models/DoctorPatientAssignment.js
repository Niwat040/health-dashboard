const mongoose = require("mongoose");

const doctorPatientAssignmentSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["active", "ended"],
      default: "active"
    },

    assignedAt: {
      type: Date,
      default: Date.now
    },

    endedAt: {
      type: Date,
      default: null
    },

    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

doctorPatientAssignmentSchema.index({ patient: 1, status: 1 });
doctorPatientAssignmentSchema.index({ doctor: 1, status: 1 });

// D3: ผู้ป่วยมีแพทย์ผู้ดูแลที่ยัง active ได้ครั้งละ 1 คน (ประวัติที่ ended เก็บไว้ได้)
doctorPatientAssignmentSchema.index(
  { patient: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
    name: "one_active_assignment_per_patient"
  }
);

module.exports = mongoose.model(
  "DoctorPatientAssignment",
  doctorPatientAssignmentSchema
);
