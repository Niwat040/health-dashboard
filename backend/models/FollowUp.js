const mongoose = require("mongoose");

const followUpSchema = new mongoose.Schema(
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

    dueDate: {
      type: Date,
      required: true
    },

    note: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },

    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending"
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

followUpSchema.index({ patient: 1, status: 1, dueDate: 1 });
followUpSchema.index({ doctor: 1, dueDate: 1 });

module.exports = mongoose.model("FollowUp", followUpSchema);
