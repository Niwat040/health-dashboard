const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6
    },

    role: {
      type: String,
      enum: ["user", "doctor", "admin"],
      default: "user"
    },

    doctorStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none"
    },

    doctorApplication: {
      _id: false,
      licenseNumber: { type: String, trim: true },
      specialty: { type: String, trim: true },
      hospital: { type: String, trim: true },
      note: { type: String, trim: true },
      submittedAt: Date
    },

    doctorReview: {
      _id: false,
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      decision: { type: String, enum: ["approved", "rejected"] },
      note: { type: String, trim: true },
      reviewedAt: Date
    }
  },
  {
    timestamps: true
  }
);

userSchema.index({ role: 1, doctorStatus: 1 });

module.exports = mongoose.model("User", userSchema);