const express = require("express");

const {
  getAssessments,
  createAssessment,
  updateAssessment,
  deleteAssessment
} = require("../controllers/assessmentController");
const {
  getRecommendations,
  createRecommendation,
  updateRecommendation,
  deleteRecommendation,
  getMyRecommendations
} = require("../controllers/recommendationController");
const {
  getFollowUps,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
  getMyFollowUps
} = require("../controllers/followUpController");

const {
  getPatientHealthRecords
} = require("../controllers/healthController");
const {
  getPatientMentalHealthRecords
} = require("../controllers/mentalHealthController");

const { protect } = require("../middleware/authMiddleware");
const {
  requireRole,
  requireApprovedDoctor
} = require("../middleware/rbacMiddleware");
const {
  requireAssignedPatient
} = require("../middleware/assignmentMiddleware");

// แพทย์: ต้องเป็นบัญชีที่อนุมัติแล้ว + ได้รับมอบหมายผู้ป่วยใน params
const doctorClinicRouter = express.Router();

doctorClinicRouter.use(protect, requireApprovedDoctor);

doctorClinicRouter.route("/patients/:patientId/assessments")
  .get(requireAssignedPatient, getAssessments)
  .post(requireAssignedPatient, createAssessment);

doctorClinicRouter.route("/patients/:patientId/assessments/:id")
  .patch(requireAssignedPatient, updateAssessment)
  .delete(requireAssignedPatient, deleteAssessment);

doctorClinicRouter.route("/patients/:patientId/recommendations")
  .get(requireAssignedPatient, getRecommendations)
  .post(requireAssignedPatient, createRecommendation);

doctorClinicRouter.route("/patients/:patientId/recommendations/:id")
  .patch(requireAssignedPatient, updateRecommendation)
  .delete(requireAssignedPatient, deleteRecommendation);

doctorClinicRouter.route("/patients/:patientId/follow-ups")
  .get(requireAssignedPatient, getFollowUps)
  .post(requireAssignedPatient, createFollowUp);

doctorClinicRouter.route("/patients/:patientId/follow-ups/:id")
  .patch(requireAssignedPatient, updateFollowUp)
  .delete(requireAssignedPatient, deleteFollowUp);

// D1: แพทย์อ่านข้อมูลสุขภาพและสุขภาพจิตของผู้ป่วย (อ่านเท่านั้น)
// ยังใช้ requireAssignedPatient ตรวจ assignment active ทุกครั้ง
// Schema และ Model เดิม ไม่มี endpoint เขียนข้อมูลแทนผู้ป่วย
doctorClinicRouter.get(
  "/patients/:patientId/health-records",
  requireAssignedPatient,
  getPatientHealthRecords
);

doctorClinicRouter.get(
  "/patients/:patientId/mental-health",
  requireAssignedPatient,
  getPatientMentalHealthRecords
);

// ผู้ป่วย: อ่านข้อมูลของตัวเองเท่านั้น
const myRouter = express.Router();

myRouter.use(protect, requireRole("user"));

myRouter.get("/recommendations", getMyRecommendations);
myRouter.get("/follow-ups", getMyFollowUps);

module.exports = {
  doctorClinicRouter,
  myRouter
};
