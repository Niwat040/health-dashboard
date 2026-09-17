const MedicalHistory = require("../models/MedicalHistory");


// GET
const getMedicalHistories = async (req, res) => {
  try {
    const histories = await MedicalHistory.find().sort({ date: -1 });

    res.status(200).json(histories);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// POST
const createMedicalHistory = async (req, res) => {
  try {
    const history = await MedicalHistory.create(req.body);

    res.status(201).json(history);
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// PUT
const updateMedicalHistory = async (req, res) => {
  try {
    const history = await MedicalHistory.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!history) {
      return res.status(404).json({
        message: "Medical history not found"
      });
    }

    res.status(200).json(history);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};


// DELETE
const deleteMedicalHistory = async (req, res) => {
  try {
    const history = await MedicalHistory.findByIdAndDelete(
      req.params.id
    );

    if (!history) {
      return res.status(404).json({
        message: "Medical history not found"
      });
    }

    res.status(200).json({
      message: "Medical history deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  getMedicalHistories,
  createMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory
};