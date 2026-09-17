const mongoose = require("mongoose");

const medicalHistorySchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true
    },

    disease: {
      type: String,
      required: true,
      trim: true
    },

    doctor: {
      type: String,
      required: true,
      trim: true
    },

    note: {
      type: String,
      default: "",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "MedicalHistory",
  medicalHistorySchema
);