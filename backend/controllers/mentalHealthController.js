const MentalHealth = require("../models/MentalHealth");


// GET all
const getMentalHealthRecords = async (req, res) => {
  try {
    const records = await MentalHealth.find().sort({ date: -1 });

    res.status(200).json(records);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};


// POST
const createMentalHealthRecord = async (req, res) => {
  try {

    const record = await MentalHealth.create(req.body);

    res.status(201).json(record);

  } catch (error) {

    res.status(400).json({
      message: error.message
    });

  }
};


// PUT
const updateMentalHealthRecord = async (req, res) => {
  try {

    const record = await MentalHealth.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!record) {
      return res.status(404).json({
        message: "Mental health record not found"
      });
    }

    res.status(200).json(record);

  } catch (error) {

    res.status(400).json({
      message: error.message
    });

  }
};


// DELETE
const deleteMentalHealthRecord = async (req, res) => {
  try {

    const record = await MentalHealth.findByIdAndDelete(
      req.params.id
    );

    if (!record) {
      return res.status(404).json({
        message: "Mental health record not found"
      });
    }

    res.status(200).json({
      message: "Mental health record deleted successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};


module.exports = {
  getMentalHealthRecords,
  createMentalHealthRecord,
  updateMentalHealthRecord,
  deleteMentalHealthRecord
};