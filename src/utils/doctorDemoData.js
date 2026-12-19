// ข้อมูลจำลองสำหรับปุ่ม "ดูตัวอย่างกราฟ" เท่านั้น (ปิดเป็นค่าเริ่มต้น ไม่ใช้แทนข้อมูลจริง)

export const DEMO_PATIENTS = [
  { patientId: "demo-p1", name: "Demo Patient A", assignedAt: "2026-11-01T08:00:00.000Z" },
  { patientId: "demo-p2", name: "Demo Patient B", assignedAt: "2026-11-10T08:00:00.000Z" },
  { patientId: "demo-p3", name: "Demo Patient C", assignedAt: "2026-11-18T08:00:00.000Z" },
  { patientId: "demo-p4", name: "Demo Patient D", assignedAt: "2026-11-25T08:00:00.000Z" },
  { patientId: "demo-p5", name: "Demo Patient E", assignedAt: "2026-12-02T08:00:00.000Z" }
];

export const DEMO_COUNTS = {
  patients: 5,
  assessments: 14,
  pendingFollowUps: 3,
  completedFollowUps: 9,
  activeRecommendations: 6
};

export const DEMO_FOLLOWUP_STATS = {
  total: 13,
  completed: 9,
  pending: 3,
  cancelled: 1,
  overdue: 1
};

export const DEMO_ASSESSMENT_TREND = [
  { month: "2026-07", count: 2 },
  { month: "2026-08", count: 3 },
  { month: "2026-09", count: 1 },
  { month: "2026-10", count: 4 },
  { month: "2026-11", count: 2 },
  { month: "2026-12", count: 2 }
];

export const DEMO_LATEST_HEALTH = [
  { patientId: "demo-p1", systolicBP: 118, diastolicBP: 76, bloodSugar: 94, bloodSugarType: "FBS" },
  { patientId: "demo-p2", systolicBP: 132, diastolicBP: 84, bloodSugar: 112, bloodSugarType: "FBS" },
  { patientId: "demo-p3", systolicBP: 148, diastolicBP: 92, bloodSugar: 142, bloodSugarType: "FBS" },
  { patientId: "demo-p4", systolicBP: 165, diastolicBP: 102, bloodSugar: 170, bloodSugarType: "FBS" }
  // demo-p5 intentionally omitted -> appears as "Not Assessed"
];

export const DEMO_HEALTH_RECORDS = [
  { _id: "dh1", date: "2026-10-05T08:00:00.000Z", weight: 74.5, bmi: 25.8, systolicBP: 142, diastolicBP: 90, bloodSugar: 134, bloodSugarType: "FBS", heartRate: 82 },
  { _id: "dh2", date: "2026-10-19T08:00:00.000Z", weight: 73.8, bmi: 25.5, systolicBP: 138, diastolicBP: 88, bloodSugar: 126, bloodSugarType: "FBS", heartRate: 80 },
  { _id: "dh3", date: "2026-11-02T08:00:00.000Z", weight: 73.1, bmi: 25.3, systolicBP: 135, diastolicBP: 85, bloodSugar: 119, bloodSugarType: "FBS", heartRate: 78 },
  { _id: "dh4", date: "2026-11-16T08:00:00.000Z", weight: 72.4, bmi: 25.0, systolicBP: 130, diastolicBP: 83, bloodSugar: 114, bloodSugarType: "FBS", heartRate: 76 },
  { _id: "dh5", date: "2026-11-30T08:00:00.000Z", weight: 71.8, bmi: 24.8, systolicBP: 126, diastolicBP: 80, bloodSugar: 108, bloodSugarType: "FBS", heartRate: 74 },
  { _id: "dh6", date: "2026-12-12T08:00:00.000Z", weight: 71.2, bmi: 24.6, systolicBP: 122, diastolicBP: 78, bloodSugar: 101, bloodSugarType: "FBS", heartRate: 72 },
  { _id: "dh7", date: "2026-12-18T08:00:00.000Z", weight: 70.9, bmi: 24.5, systolicBP: 119, diastolicBP: 76, bloodSugar: 96, bloodSugarType: "FBS", heartRate: 71 }
];

export const DEMO_MENTAL_RECORDS = [
  { _id: "dm1", date: "2026-10-05", phq9: 12, st5: 9, mood: "stressed" },
  { _id: "dm2", date: "2026-10-19", phq9: 10, st5: 8, mood: "stressed" },
  { _id: "dm3", date: "2026-11-02", phq9: 8, st5: 6, mood: "normal" },
  { _id: "dm4", date: "2026-11-16", phq9: 7, st5: 5, mood: "normal" },
  { _id: "dm5", date: "2026-11-30", phq9: 5, st5: 4, mood: "normal" },
  { _id: "dm6", date: "2026-12-18", phq9: 4, st5: 3, mood: "normal" }
];
