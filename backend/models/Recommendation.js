const mongoose = require("mongoose");

const recommendationSchema = new mongoose.Schema(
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

    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      default: null
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    detail: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    category: {
      type: String,
      enum: [
        "medication",
        "lifestyle",
        "diet",
        "exercise",
        "follow-up",
        "other"
      ],
      default: "other"
    },

    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active"
    }
  },
  {
    timestamps: true
  }
);

recommendationSchema.index({ patient: 1, status: 1, createdAt: -1 });
recommendationSchema.index({ doctor: 1, createdAt: -1 });

module.exports = mongoose.model(
  "Recommendation",
  recommendationSchema
);
