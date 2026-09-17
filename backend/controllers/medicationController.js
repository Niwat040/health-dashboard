const Medication = require("../models/Medication");


// GET
const getMedications = async (req, res) => {
  try {
    const medications = await Medication.find({
      user: req.user._id
    });

    res.status(200).json(medications);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// POST
const createMedication = async (req, res) => {
  try {
    const medication = await Medication.create({
      ...req.body,
      user: req.user._id
    });

    res.status(201).json(medication);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// PUT
const updateMedication = async (req, res) => {
  try {
    const medication = await Medication.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      req.body,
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

    res.status(200).json(medication);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// DELETE
const deleteMedication = async (req, res) => {
  try {
    const medication = await Medication.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!medication) {
      return res.status(404).json({
        message: "Medication not found"
      });
    }

    res.status(200).json({
      message: "Medication deleted"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  getMedications,
  createMedication,
  updateMedication,
  deleteMedication
};