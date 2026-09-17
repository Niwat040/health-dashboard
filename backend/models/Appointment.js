const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
    {
        doctor: {
            type: String,
            required: true,
            trim: true
        },
        date: {
            type: String,
            required: true
        },
        time: {
            type: String,
            required: true
        },
        place: {
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["Upcoming", "Completed", "Cancelled"],
            default: "Upcoming"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Appointment", appointmentSchema);