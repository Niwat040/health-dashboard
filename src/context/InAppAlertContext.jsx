import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { useAuth } from "./AuthContext";
import { useHealth } from "./HealthContext";
import { useMentalHealth } from "./MentalHealthContext";
import {
  getMyFollowUps,
  getMyRecommendations
} from "../services/myClinicService";
import {
  getAlertPrefs,
  getDismissedAlerts,
  getSnoozedAlerts,
  markAlertDismissed,
  PREFS_EVENT,
  snoozeAlertById
} from "../utils/inAppAlertPrefs";

const InAppAlertContext = createContext(null);

function getTodayKey(now) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isTimeReached(hhmm, now) {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return false;
  const [h, m] = hhmm.split(":").map(Number);
  return now.getHours() > h || (now.getHours() === h && now.getMinutes() >= m);
}

export function InAppAlertProvider({ children }) {
  const { user, token } = useAuth();
  const { records, loading: healthLoading } = useHealth();
  const { mentalRecords, loading: mentalLoading } = useMentalHealth();

  const userId = user?.id || user?._id || "";
  const [tick, setTick] = useState(0);
  const [clinicData, setClinicData] = useState({
    followUps: [],
    recommendations: [],
    loaded: false
  });

  // รับการอัปเดตการตั้งค่าจากหน้า Settings และอัปเดตเวลาทุก 30 วินาที
  useEffect(() => {
    const onPrefsUpdate = () => setTick((t) => t + 1);
    window.addEventListener(PREFS_EVENT, onPrefsUpdate);
    const timer = setInterval(() => setTick((t) => t + 1), 30000);
    return () => {
      window.removeEventListener(PREFS_EVENT, onPrefsUpdate);
      clearInterval(timer);
    };
  }, []);

  // โหลด Follow-ups และ Recommendations จริงของ User
  useEffect(() => {
    let cancelled = false;
    if (!token || user?.role !== "user") {
      return;
    }

    Promise.all([
      getMyFollowUps("pending").catch(() => ({ followUps: [] })),
      getMyRecommendations("active").catch(() => ({ recommendations: [] }))
    ]).then(([fuRes, recRes]) => {
      if (cancelled) return;
      setClinicData({
        followUps: Array.isArray(fuRes?.followUps) ? fuRes.followUps : [],
        recommendations: Array.isArray(recRes?.recommendations)
          ? recRes.recommendations
          : [],
        loaded: true
      });
    });

    return () => {
      cancelled = true;
    };
  }, [token, user?.role]);

  // คำนวณคิวแจ้งเตือนจากข้อมูลจริง (กันแจ้งเตือนซ้ำด้วย dismissed + snoozed)
  const queue = useMemo(() => {
    void tick; // ใช้กระตุ้น re-evaluate ทุก 30 วินาทีหรือเมื่อ dismiss/snooze
    if (!userId || user?.role !== "user") return [];
    const prefs = getAlertPrefs(userId);
    if (!prefs.enabled || healthLoading || mentalLoading) return [];

    const now = new Date();
    const todayKey = getTodayKey(now);
    const nowTs = now.getTime();
    const dismissed = getDismissedAlerts(userId);
    const snoozed = getSnoozedAlerts(userId);

    const isAllowed = (id) => {
      if (dismissed[id]) return false;
      if (snoozed[id] && snoozed[id] > nowTs) return false;
      return true;
    };

    const nextAlerts = [];

    // 1. แจ้งเตือน Follow-up ใหม่จากแพทย์
    if (prefs.doctorUpdates && clinicData.loaded) {
      const latestFu = clinicData.followUps[0];
      if (latestFu?._id) {
        const id = `fu_${latestFu._id}`;
        if (isAllowed(id)) {
          nextAlerts.push({
            id,
            type: "doctor",
            titleTh: "มีรายการติดตามผลจากแพทย์",
            titleEn: "New Doctor Follow-up",
            messageTh:
              latestFu.note || "แพทย์ผู้ดูแลได้กำหนดรายการติดตามผลใหม่ให้คุณ",
            messageEn:
              latestFu.note || "Your doctor has scheduled a new follow-up for you.",
            actionLabelTh: "ดูรายการติดตามผล",
            actionLabelEn: "View Follow-ups",
            actionPath: "/follow-ups"
          });
        }
      }

      // 2. แจ้งเตือน Recommendation ใหม่จากแพทย์
      const latestRec = clinicData.recommendations[0];
      if (latestRec?._id) {
        const id = `rec_${latestRec._id}`;
        if (isAllowed(id)) {
          nextAlerts.push({
            id,
            type: "doctor",
            titleTh: "คำแนะนำใหม่จากแพทย์",
            titleEn: "New Doctor Recommendation",
            messageTh: latestRec.title || "แพทย์ผู้ดูแลได้บันทึกคำแนะนำสุขภาพให้คุณ",
            messageEn:
              latestRec.title || "Your doctor added a new health recommendation.",
            actionLabelTh: "อ่านคำแนะนำ",
            actionLabelEn: "View Recommendations",
            actionPath: "/recommendations"
          });
        }
      }
    }

    // 3. แจ้งเตือนเมื่อถึงเวลาที่ตั้งไว้ / รอบบันทึกสุขภาพกายวันนี้
    if (prefs.physicalReminder && isTimeReached(prefs.dailyTime, now)) {
      const hasTodayPhysical = records.some((r) => {
        const d = new Date(r.date);
        if (Number.isNaN(d.getTime())) return false;
        return getTodayKey(d) === todayKey;
      });

      if (!hasTodayPhysical) {
        const id = `physical_daily_${todayKey}`;
        if (isAllowed(id)) {
          nextAlerts.push({
            id,
            type: "physical",
            titleTh: "ถึงเวลาบันทึกข้อมูลสุขภาพวันนี้",
            titleEn: "Time for Your Daily Health Check",
            messageTh: `ครบกำหนดเวลา ${prefs.dailyTime} น. แล้ว อย่าลืมบันทึกน้ำหนัก ความดัน หรือชีพจรของคุณวันนี้`,
            messageEn: `It's past ${prefs.dailyTime}. Remember to log your weight, blood pressure, or heart rate today.`,
            actionLabelTh: "บันทึกสุขภาพ",
            actionLabelEn: "Add Record",
            actionPath: "/records"
          });
        }
      }
    }

    // 4. แจ้งเตือนรอบประเมิน PHQ-9 / ST-5 (เมื่อยังไม่เคยประเมิน หรือเกิน 7 วัน)
    if (prefs.mentalReminder) {
      const sortedMental = [...mentalRecords].sort(
        (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
      );
      const latestMental =
        sortedMental.length > 0 ? sortedMental[sortedMental.length - 1] : null;
      const daysSinceMental = latestMental
        ? (nowTs - new Date(latestMental.date).getTime()) / (1000 * 60 * 60 * 24)
        : Infinity;

      if (daysSinceMental >= 7) {
        const id = `mental_cycle_${todayKey}`;
        if (isAllowed(id)) {
          nextAlerts.push({
            id,
            type: "mental",
            titleTh: "ถึงรอบประเมินสุขภาพจิต (PHQ-9 / ST-5)",
            titleEn: "Mental Health Check-in Due (PHQ-9 / ST-5)",
            messageTh:
              "ครบกำหนดรอบ 7 วันแล้ว มาติดตามแนวโน้มความเครียดและอารมณ์ของคุณกัน",
            messageEn:
              "It has been 7+ days since your last check-in. Take a moment to update your PHQ-9 & ST-5.",
            actionLabelTh: "ประเมินสุขภาพจิต",
            actionLabelEn: "Check In Now",
            actionPath: "/mental-health"
          });
        }
      }
    }

    return nextAlerts;
  }, [
    tick,
    userId,
    user?.role,
    healthLoading,
    mentalLoading,
    records,
    mentalRecords,
    clinicData
  ]);

  const dismissAlert = useCallback(
    (alertId) => {
      if (userId) markAlertDismissed(userId, alertId);
      setTick((t) => t + 1);
    },
    [userId]
  );

  const snoozeAlert = useCallback(
    (alertId, minutes = 15) => {
      if (userId) snoozeAlertById(userId, alertId, minutes);
      setTick((t) => t + 1);
    },
    [userId]
  );

  const activeAlert = queue.length > 0 ? queue[0] : null;

  return (
    <InAppAlertContext.Provider
      value={{
        activeAlert,
        pendingCount: queue.length,
        dismissAlert,
        snoozeAlert
      }}
    >
      {children}
    </InAppAlertContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInAppAlert() {
  return useContext(InAppAlertContext);
}
