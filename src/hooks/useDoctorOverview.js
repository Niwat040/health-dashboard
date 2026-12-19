import { useEffect, useState } from "react";

import { getDoctorOverview, getMyPatients } from "../services/doctorService";

// ค่าเดิมคงไว้เพื่อไม่ให้ไฟล์ที่อ้างถึงพัง (ไม่ได้ใช้จำกัดการนับแล้ว)
// D2: ตัวเลข KPI มาจาก GET /api/doctor/overview ซึ่งนับฝั่งเซิร์ฟเวอร์ทั้งชุด
export const OVERVIEW_PATIENT_LIMIT = 20;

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

// โหลดภาพรวมจาก endpoint เดียว: ตัวเลข KPI + รายการล่าสุดไม่เกิน 5–10 แถว
// ตัวเลข KPI ไม่ได้มาจากความยาวของรายการที่แสดง
export default function useDoctorOverview() {
  const [patients, setPatients] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [activities, setActivities] = useState([]);
  const [counts, setCounts] = useState(EMPTY_COUNTS);
  const [followUpStats, setFollowUpStats] = useState(EMPTY_FOLLOWUP_STATS);
  const [assessmentTrend, setAssessmentTrend] = useState([]);
  const [latestHealthByPatient, setLatestHealthByPatient] = useState([]);
  const [failed, setFailed] = useState({
    assessments: 0,
    followUps: 0,
    recommendations: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      const [patientsResult, overviewResult] = await Promise.allSettled([
        getMyPatients(),
        getDoctorOverview()
      ]);

      if (cancelled) return;

      if (patientsResult.status === "fulfilled") {
        const data = patientsResult.value;

        setPatients(Array.isArray(data.patients) ? data.patients : []);
      } else {
        setPatients([]);
      }

      if (overviewResult.status === "fulfilled") {
        const data = overviewResult.value || {};

        setCounts({ ...EMPTY_COUNTS, ...(data.counts || {}) });
        setFollowUpStats({
          ...EMPTY_FOLLOWUP_STATS,
          ...(data.followUpStats || {})
        });
        setAssessmentTrend(
          Array.isArray(data.assessmentTrend) ? data.assessmentTrend : []
        );
        setLatestHealthByPatient(
          Array.isArray(data.latestHealthByPatient)
            ? data.latestHealthByPatient
            : []
        );
        setAssessments(
          Array.isArray(data.recentAssessments) ? data.recentAssessments : []
        );
        setFollowUps(
          Array.isArray(data.pendingFollowUps) ? data.pendingFollowUps : []
        );
        setActivities(
          Array.isArray(data.recentFollowUps) ? data.recentFollowUps : []
        );
        setFailed({ assessments: 0, followUps: 0, recommendations: 0 });
      } else {
        setCounts(EMPTY_COUNTS);
        setFollowUpStats(EMPTY_FOLLOWUP_STATS);
        setAssessmentTrend([]);
        setLatestHealthByPatient([]);
        setAssessments([]);
        setFollowUps([]);
        setActivities([]);
        setFailed({ assessments: 1, followUps: 1, recommendations: 1 });
      }

      const failedResults = [patientsResult, overviewResult].filter(
        (result) => result.status !== "fulfilled"
      );

      if (failedResults.length > 0) {
        const firstError = failedResults[0].reason;

        setForbidden(firstError?.response?.status === 403);
        setError(
          firstError?.response?.data?.message ||
            "ไม่สามารถโหลดข้อมูลภาพรวมได้ กรุณาลองใหม่"
        );
      } else {
        setForbidden(false);
        setError("");
      }

      setLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refresh = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  return {
    patients,
    assessments,
    followUps,
    activities,
    counts,
    followUpStats,
    assessmentTrend,
    latestHealthByPatient,
    failed,
    loading,
    error,
    forbidden,
    refresh,
    // endpoint ใหม่นับครบทุกผู้ป่วย จึงไม่มีการตัดข้อมูลอีก
    truncated: false
  };
}
