const mongoose = require("mongoose");
const DoctorPatientAssignment = require("../models/DoctorPatientAssignment");
const User = require("../models/User");
const Assessment = require("../models/Assessment");
const FollowUp = require("../models/FollowUp");
const Recommendation = require("../models/Recommendation");
const HealthRecord = require("../models/HealthRecord");

// GET: สรุปภาพรวมของแพทย์ด้วยการนับฝั่งเซิร์ฟเวอร์ (ไม่จำกัดจำนวนผู้ป่วย)
// นับเฉพาะคู่ (แพทย์คนนี้, ผู้ป่วยที่ยังมี assignment active และบัญชียังมีอยู่)
// ใช้ Model เดิมทั้งหมด ไม่แก้ Schema
const EMPTY_COUNTS = {
  patients: 0,
  assessments: 0,
  pendingFollowUps: 0,
  completedFollowUps: 0,
  activeRecommendations: 0
};

const EMPTY_FOLLOWUP_STATS = {
  total: 0,
  completed: 0,
  pending: 0,
  cancelled: 0,
  overdue: 0
};

// โหลดผู้ป่วยที่มี assignment active ของแพทย์คนนี้เท่านั้น (ใช้ร่วมกันทั้ง overview และ calendar)
async function getActivePatientsForDoctor(doctorId) {
  const assignments = await DoctorPatientAssignment.find({
    doctor: doctorId,
    status: "active"
  })
    .sort({ assignedAt: -1, _id: -1 })
    .select("patient assignedAt")
    .lean();

  const patientIds = assignments.map((assignment) => assignment.patient);

  if (patientIds.length === 0) {
    return { patients: [], activePatientObjectIds: [], nameById: new Map() };
  }

  const users = await User.find({ _id: { $in: patientIds } })
    .select("name")
    .lean();

  const nameById = new Map(
    users.map((patient) => [String(patient._id), patient.name])
  );

  const patients = assignments
    .filter((assignment) => nameById.has(String(assignment.patient)))
    .map((assignment) => ({
      patientId: String(assignment.patient),
      name: nameById.get(String(assignment.patient)),
      assignedAt: assignment.assignedAt
    }));

  const activePatientObjectIds = patients.map(
    (patient) => new mongoose.Types.ObjectId(patient.patientId)
  );

  return { patients, activePatientObjectIds, nameById };
}

// สร้างรายการ 6 เดือนล่าสุด (YYYY-MM) สำหรับแนวโน้มการประเมิน
function getLastSixMonthKeys(now = new Date()) {
  const keys = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    keys.push(`${yyyy}-${mm}`);
  }
  return keys;
}

const getDoctorOverview = async (req, res) => {
  try {
    const doctorId = req.user._id;
    const { patients, activePatientObjectIds, nameById } =
      await getActivePatientsForDoctor(doctorId);

    const monthKeys = getLastSixMonthKeys();

    if (activePatientObjectIds.length === 0) {
      return res.status(200).json({
        counts: { ...EMPTY_COUNTS },
        followUpStats: { ...EMPTY_FOLLOWUP_STATS },
        assessmentTrend: monthKeys.map((month) => ({ month, count: 0 })),
        latestHealthByPatient: [],
        recentAssessments: [],
        pendingFollowUps: [],
        recentFollowUps: []
      });
    }

    const withName = (row) => ({
      ...row,
      patientId: String(row.patient),
      patientName: nameById.get(String(row.patient)) || ""
    });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const sixMonthsStart = new Date(
      Date.UTC(
        new Date().getUTCFullYear(),
        new Date().getUTCMonth() - 5,
        1,
        0,
        0,
        0
      )
    );

    const [
      assessmentCount,
      pendingFollowUpCount,
      completedFollowUpCount,
      cancelledFollowUpCount,
      overdueFollowUpCount,
      activeRecommendationCount,
      recentAssessments,
      pendingFollowUps,
      recentFollowUps,
      assessmentMonthlyAgg,
      latestHealthAgg
    ] = await Promise.all([
      Assessment.countDocuments({
        doctor: doctorId,
        patient: { $in: activePatientObjectIds }
      }),
      FollowUp.countDocuments({
        doctor: doctorId,
        status: "pending",
        patient: { $in: activePatientObjectIds }
      }),
      FollowUp.countDocuments({
        doctor: doctorId,
        status: "completed",
        patient: { $in: activePatientObjectIds }
      }),
      FollowUp.countDocuments({
        doctor: doctorId,
        status: "cancelled",
        patient: { $in: activePatientObjectIds }
      }),
      FollowUp.countDocuments({
        doctor: doctorId,
        status: "pending",
        dueDate: { $lt: startOfToday },
        patient: { $in: activePatientObjectIds }
      }),
      Recommendation.countDocuments({
        doctor: doctorId,
        status: "active",
        patient: { $in: activePatientObjectIds }
      }),
      Assessment.find({
        doctor: doctorId,
        patient: { $in: activePatientObjectIds }
      })
        .sort({ visitDate: -1, _id: -1 })
        .limit(5)
        .select("patient visitDate chiefComplaint diagnosis createdAt")
        .lean(),
      FollowUp.find({
        doctor: doctorId,
        status: "pending",
        patient: { $in: activePatientObjectIds }
      })
        .sort({ dueDate: 1, _id: 1 })
        .limit(5)
        .select("patient dueDate note status")
        .lean(),
      FollowUp.find({
        doctor: doctorId,
        patient: { $in: activePatientObjectIds }
      })
        .sort({ updatedAt: -1, _id: -1 })
        .limit(10)
        .select("patient dueDate note status updatedAt createdAt")
        .lean(),
      Assessment.aggregate([
        {
          $match: {
            doctor: doctorId,
            patient: { $in: activePatientObjectIds },
            visitDate: { $gte: sixMonthsStart }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m", date: "$visitDate" }
            },
            count: { $sum: 1 }
          }
        }
      ]),
      HealthRecord.aggregate([
        {
          $match: {
            user: { $in: activePatientObjectIds }
          }
        },
        { $sort: { date: -1, createdAt: -1 } },
        {
          $group: {
            _id: "$user",
            date: { $first: "$date" },
            systolicBP: { $first: "$systolicBP" },
            diastolicBP: { $first: "$diastolicBP" },
            bloodPressure: { $first: "$bloodPressure" },
            bloodSugar: { $first: "$bloodSugar" },
            bloodSugarType: { $first: "$bloodSugarType" }
          }
        }
      ])
    ]);

    const monthlyMap = new Map(
      assessmentMonthlyAgg.map((row) => [row._id, row.count])
    );

    const assessmentTrend = monthKeys.map((month) => ({
      month,
      count: monthlyMap.get(month) || 0
    }));

    const latestHealthByPatient = latestHealthAgg.map((row) => ({
      patientId: String(row._id),
      patientName: nameById.get(String(row._id)) || "",
      date: row.date,
      systolicBP: row.systolicBP ?? null,
      diastolicBP: row.diastolicBP ?? null,
      bloodPressure: row.bloodPressure ?? null,
      bloodSugar: row.bloodSugar ?? null,
      bloodSugarType: row.bloodSugarType ?? null
    }));

    const totalFollowUps =
      pendingFollowUpCount + completedFollowUpCount + cancelledFollowUpCount;

    return res.status(200).json({
      counts: {
        patients: patients.length,
        assessments: assessmentCount,
        pendingFollowUps: pendingFollowUpCount,
        completedFollowUps: completedFollowUpCount,
        activeRecommendations: activeRecommendationCount
      },
      followUpStats: {
        total: totalFollowUps,
        completed: completedFollowUpCount,
        pending: pendingFollowUpCount,
        cancelled: cancelledFollowUpCount,
        overdue: overdueFollowUpCount
      },
      assessmentTrend,
      latestHealthByPatient,
      recentAssessments: recentAssessments.map(withName),
      pendingFollowUps: pendingFollowUps.map(withName),
      recentFollowUps: recentFollowUps.map(withName)
    });
  } catch (error) {
    console.error("Get doctor overview failed:", error.message);
    console.error("Get doctor overview stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get doctor overview"
    });
  }
};

// GET /api/doctor/follow-ups?month=YYYY-MM
// คืนรายการนัดติดตามทั้งหมดของเดือนที่ระบุ เฉพาะผู้ป่วยที่ยัง active ของแพทย์คนนี้
const getDoctorFollowUpsByMonth = async (req, res) => {
  try {
    const doctorId = req.user._id;
    const rawMonth = typeof req.query.month === "string" ? req.query.month.trim() : "";

    let year;
    let monthIndex;

    if (!rawMonth) {
      const now = new Date();
      year = now.getFullYear();
      monthIndex = now.getMonth();
    } else {
      const match = /^(\d{4})-(\d{2})$/.exec(rawMonth);
      if (!match) {
        return res.status(400).json({
          message: "Invalid month format. Expected YYYY-MM."
        });
      }
      year = Number(match[1]);
      monthIndex = Number(match[2]) - 1;
      if (monthIndex < 0 || monthIndex > 11) {
        return res.status(400).json({
          message: "Invalid month value. Expected 01-12."
        });
      }
    }

    const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    const startDate = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0));

    const { activePatientObjectIds, nameById } =
      await getActivePatientsForDoctor(doctorId);

    if (activePatientObjectIds.length === 0) {
      return res.status(200).json({
        month: monthKey,
        count: 0,
        followUps: []
      });
    }

    const rows = await FollowUp.find({
      doctor: doctorId,
      patient: { $in: activePatientObjectIds },
      dueDate: { $gte: startDate, $lt: endDate }
    })
      .sort({ dueDate: 1, _id: 1 })
      .select("patient dueDate note status completedAt")
      .lean();

    const followUps = rows.map((row) => ({
      ...row,
      patientId: String(row.patient),
      patientName: nameById.get(String(row.patient)) || ""
    }));

    return res.status(200).json({
      month: monthKey,
      count: followUps.length,
      followUps
    });
  } catch (error) {
    console.error("Get doctor monthly follow-ups failed:", error.message);
    console.error("Get doctor monthly follow-ups stack:", error.stack);
    return res.status(500).json({
      message: "Unable to get follow-ups for month"
    });
  }
};

module.exports = {
  getDoctorOverview,
  getDoctorFollowUpsByMonth
};
