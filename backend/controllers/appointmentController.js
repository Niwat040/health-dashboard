const Appointment = require("../models/Appointment");

// GET: ดึงเฉพาะนัดหมายของผู้ใช้ที่เข้าสู่ระบบ
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      user: req.user._id
    }).sort({ date: 1, time: 1 });

    return res.status(200).json(appointments);
  } catch (error) {
    console.error("Get appointments error:", error.message);
    return res.status(500).json({
      message: "Unable to retrieve appointments"
    });
  }
};

// POST: สร้างนัดหมาย โดยกำหนดเจ้าของจาก JWT
const createAppointment = async (req, res) => {
  try {
    const { doctor, date, time, place, status } = req.body || {};

    if (
      typeof doctor !== "string" ||
      typeof date !== "string" ||
      typeof time !== "string" ||
      typeof place !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid appointment data"
      });
    }

    if (
      !doctor.trim() ||
      !date.trim() ||
      !time.trim() ||
      !place.trim()
    ) {
      return res.status(400).json({
        message: "Please provide doctor, date, time and place"
      });
    }

    const appointmentData = {
      doctor: doctor.trim(),
      date: date.trim(),
      time: time.trim(),
      place: place.trim(),
      user: req.user._id
    };

    if (status !== undefined) {
      appointmentData.status = status;
    }

    const appointment = await Appointment.create(appointmentData);

    return res.status(201).json(appointment);
  } catch (error) {
    console.error("Create appointment error:", error.message);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid appointment data"
      });
    }

    return res.status(500).json({
      message: "Unable to create appointment"
    });
  }
};

// PUT: แก้ไขเฉพาะฟิลด์ที่อนุญาตและเป็นข้อมูลของเจ้าของบัญชี
const updateAppointment = async (req, res) => {
  try {
    const { doctor, date, time, place, status } = req.body || {};

    const allowedUpdates = {};

    if (doctor !== undefined) allowedUpdates.doctor = doctor;
    if (date !== undefined) allowedUpdates.date = date;
    if (time !== undefined) allowedUpdates.time = time;
    if (place !== undefined) allowedUpdates.place = place;
    if (status !== undefined) allowedUpdates.status = status;

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update"
      });
    }

    for (const field of ["doctor", "date", "time", "place"]) {
      if (allowedUpdates[field] !== undefined) {
        if (
          typeof allowedUpdates[field] !== "string" ||
          !allowedUpdates[field].trim()
        ) {
          return res.status(400).json({
            message: "Invalid appointment data"
          });
        }

        allowedUpdates[field] = allowedUpdates[field].trim();
      }
    }

    const appointment = await Appointment.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      {
        $set: allowedUpdates
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    return res.status(200).json(appointment);
  } catch (error) {
    console.error("Update appointment error:", error.message);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid appointment data"
      });
    }

    return res.status(500).json({
      message: "Unable to update appointment"
    });
  }
};

// DELETE: ลบได้เฉพาะนัดหมายของเจ้าของบัญชี
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    return res.status(200).json({
      message: "Appointment deleted successfully"
    });
  } catch (error) {
    console.error("Delete appointment error:", error.message);
    return res.status(500).json({
      message: "Unable to delete appointment"
    });
  }
};

module.exports = {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment
};