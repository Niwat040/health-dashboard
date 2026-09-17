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
      required: true
    },

    bmi: {
      type: Number,
      required: true
    },

    bloodPressure: {
      type: Number,
      required: true
    },

    bloodSugar: {
      type: Number,
      required: true
    },

    heartRate: {
      type: Number,
      required: true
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