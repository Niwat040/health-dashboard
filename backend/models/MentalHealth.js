const mongoose = require("mongoose");

const mentalHealthSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true
    },

    phq9: {
      type: Number,
      required: true,
      min: 0,
      max: 27
    },

    st5: {
      type: Number,
      required: true,
      min: 0,
      max: 15
    },

    mood: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "MentalHealth",
  mentalHealthSchema
);