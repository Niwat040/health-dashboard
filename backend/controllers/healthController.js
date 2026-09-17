const HealthRecord = require("../models/HealthRecord");


// GET all health records ของ user ที่ login
const getHealthRecords = async (req, res) => {
  try {
    const records = await HealthRecord.find({
      user: req.user._id
    }).sort({ date: 1 });

    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// CREATE health record
const createHealthRecord = async (req, res) => {
  try {
    const {
      date,
      weight,
      bmi,
      bloodPressure,
      bloodSugar,
      heartRate
    } = req.body;

    const record = await HealthRecord.create({
      user: req.user._id,
      date,
      weight,
      bmi,
      bloodPressure,
      bloodSugar,
      heartRate
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// UPDATE health record
const updateHealthRecord = async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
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

    if (!record) {
      return res.status(404).json({
        message: "Health record not found"
      });
    }

    res.status(200).json(record);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// DELETE health record
const deleteHealthRecord = async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!record) {
      return res.status(404).json({
        message: "Health record not found"
      });
    }

    res.status(200).json({
      message: "Health record deleted"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  getHealthRecords,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord
};