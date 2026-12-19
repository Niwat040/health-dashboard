const mongoose = require("mongoose");
const Medication = require("../models/Medication");

const getMedications = async (req, res) => {
  try {
    const medications = await Medication.find({
      user: req.user._id
    });

    return res.status(200).json(medications);
  } catch (error) {
    console.error("Get medications failed:", error);
    return res.status(500).json({
      message: "Unable to retrieve medications"
    });
  }
};

const createMedication = async (req, res) => {
  try {
    const { name, dose, time, status } = req.body || {};

    if (
      typeof name !== "string" || !name.trim() ||
      typeof dose !== "string" || !dose.trim() ||
      typeof time !== "string" || !time.trim()
    ) {
      return res.status(400).json({
        message: "Name, dose, and time are required"
      });
    }

    if (status !== undefined &&
        (typeof status !== "string" || !status.trim())) {
      return res.status(400).json({
        message: "Invalid status"
      });
    }

    const medication = await Medication.create({
      name: name.trim(),
      dose: dose.trim(),
      time: time.trim(),
      ...(status !== undefined ? { status: status.trim() } : {}),
      user: req.user._id
    });

    return res.status(201).json(medication);
  } catch (error) {
    if (error.name === "ValidationError" ||
        error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid medication data"
      });
    }

    console.error("Create medication failed:", error);
    return res.status(500).json({
      message: "Unable to create medication"
    });
  }
};

const updateMedication = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid medication ID"
      });
    }

    const { name, dose, time, status } = req.body || {};
    const allowedUpdates = {};

    const fields = { name, dose, time, status };

    for (const [field, value] of Object.entries(fields)) {
      if (value === undefined) continue;

      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          message: `Invalid ${field}`
        });
      }

      allowedUpdates[field] = value.trim();
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update"
      });
    }

    const medication = await Medication.findOneAndUpdate(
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

    if (!medication) {
      return res.status(404).json({
        message: "Medication not found"
      });
    }

    return res.status(200).json(medication);
  } catch (error) {
    if (error.name === "ValidationError" ||
        error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid medication data"
      });
    }

    console.error("Update medication failed:", error);
    return res.status(500).json({
      message: "Unable to update medication"
    });
  }
};

const deleteMedication = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid medication ID"
      });
    }

    const medication = await Medication.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!medication) {
      return res.status(404).json({
        message: "Medication not found"
      });
    }

    return res.status(200).json({
      message: "Medication deleted"
    });
  } catch (error) {
    console.error("Delete medication failed:", error);
    return res.status(500).json({
      message: "Unable to delete medication"
    });
  }
};

module.exports = {
  getMedications,
  createMedication,
  updateMedication,
  deleteMedication
};