import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
  ArrowRight,
  BellRing,
  Brain,
  Clock,
  HeartPulse,
  Stethoscope,
  X
} from "lucide-react-native";
import api from "../config/api";
import { useAppPreferences } from "../context/AppPreferencesContext";

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

export default function InAppAlertBanner() {
  const navigation = useNavigation();
  const { colors, isEn } = useAppPreferences();

  const [alerts, setAlerts] = useState([]);
  const [dismissedIds, setDismissedIds] = useState({});
  const [snoozedUntil, setSnoozedUntil] = useState({});

  useEffect(() => {
    let cancelled = false;

    const checkRealAlerts = async () => {
      try {
        const [hRes, mRes, fuRes, recRes] = await Promise.all([
          api.get("/health").catch(() => ({ data: [] })),
          api.get("/mental-health").catch(() => ({ data: [] })),
          api.get("/my/follow-ups", { params: { status: "pending" } }).catch(() => ({ data: {} })),
          api.get("/my/recommendations", { params: { status: "active" } }).catch(() => ({ data: {} }))
        ]);

        if (cancelled) return;

        const todayKey = getTodayKey();
        const next = [];

        const followUps = Array.isArray(fuRes.data?.followUps) ? fuRes.data.followUps : [];
        if (followUps[0]?._id) {
          next.push({
            id: `fu_${followUps[0]._id}`,
            type: "doctor",
            titleTh: "มีรายการติดตามผลจากแพทย์",
            titleEn: "New Doctor Follow-up",
            messageTh: followUps[0].note || "แพทย์ผู้ดูแลได้กำหนดรายการติดตามผลใหม่ให้คุณ",
            messageEn: followUps[0].note || "Your doctor scheduled a new follow-up.",
            actionTh: "ดูรายการ",
            actionEn: "View",
            targetTab: "CareProfile"
          });
        }

        const recs = Array.isArray(recRes.data?.recommendations) ? recRes.data.recommendations : [];
        if (recs[0]?._id) {
          next.push({
            id: `rec_${recs[0]._id}`,
            type: "doctor",
            titleTh: "คำแนะนำใหม่จากแพทย์",
            titleEn: "New Doctor Recommendation",
            messageTh: recs[0].title || "แพทย์ผู้ดูแลได้บันทึกคำแนะนำสุขภาพให้คุณ",
            messageEn: recs[0].title || "Your doctor added a new recommendation.",
            actionTh: "อ่านคำแนะนำ",
            actionEn: "Read",
            targetTab: "CareProfile"
          });
        }

        const healthList = Array.isArray(hRes.data) ? hRes.data : [];
        const hasToday = healthList.some((r) => {
          const d = new Date(r.date);
          if (Number.isNaN(d.getTime())) return false;
          const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
            d.getDate()
          ).padStart(2, "0")}`;
          return k === todayKey;
        });

        if (!hasToday) {
          next.push({
            id: `physical_${todayKey}`,
            type: "physical",
            titleTh: "ถึงรอบบันทึกสุขภาพวันนี้",
            titleEn: "Daily Health Check Reminder",
            messageTh: "วันนี้ยังไม่ได้บันทึกน้ำหนัก ความดัน หรือชีพจรของคุณ",
            messageEn: "You haven't logged your physical health measurements today.",
            actionTh: "บันทึกเลย",
            actionEn: "Log Now",
            targetTab: "Health"
          });
        }

        const mentalList = Array.isArray(mRes.data) ? mRes.data : [];
        const sortedM = [...mentalList].sort(
          (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
        );
        const latestM = sortedM[sortedM.length - 1];
        const daysSinceM = latestM
          ? (Date.now() - new Date(latestM.date).getTime()) / (1000 * 60 * 60 * 24)
          : Infinity;

        if (daysSinceM >= 7) {
          next.push({
            id: `mental_${todayKey}`,
            type: "mental",
            titleTh: "ถึงรอบประเมิน PHQ-9 / ST-5",
            titleEn: "PHQ-9 / ST-5 Check-in Due",
            messageTh: "ครบกำหนด 7 วันแล้ว มาประเมินสุขภาพจิตเพื่อติดตามแนวโน้มกัน",
            messageEn: "It's been 7+ days since your last mental health check-in.",
            actionTh: "ประเมินเลย",
            actionEn: "Assess",
            targetTab: "Health"
          });
        }

        setAlerts(next);
      } catch {
        // ignore network errors silently
      }
    };

    checkRealAlerts();
    const timer = setInterval(checkRealAlerts, 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const nowTs = Date.now();
  const visibleAlerts = alerts.filter((a) => {
    if (dismissedIds[a.id]) return false;
    if (snoozedUntil[a.id] && snoozedUntil[a.id] > nowTs) return false;
    return true;
  });

  const active = visibleAlerts[0];
  if (!active) return null;

  const handleDismiss = () => {
    setDismissedIds((prev) => ({ ...prev, [active.id]: true }));
  };

  const handleSnooze = () => {
    setSnoozedUntil((prev) => ({
      ...prev,
      [active.id]: Date.now() + 15 * 60 * 1000
    }));
  };

  const handleAction = () => {
    handleDismiss();
    if (active.targetTab) {
      navigation.navigate(active.targetTab);
    }
  };

  const renderIcon = () => {
    if (active.type === "mental") return <Brain size={18} color={colors.lavender} />;
    if (active.type === "doctor") return <Stethoscope size={18} color={colors.yellow} />;
    if (active.type === "physical") return <HeartPulse size={18} color={colors.mint} />;
    return <BellRing size={18} color={colors.mint} />;
  };

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.mint
          }
        ]}
      >
        <View style={styles.topRow}>
          <View style={[styles.iconBox, { backgroundColor: colors.surface }]}>
            {renderIcon()}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.kicker, { color: colors.mint }]}>
              {isEn ? "HEALTH ALERT" : "แจ้งเตือนสุขภาพ"}
              {visibleAlerts.length > 1 ? ` (+${visibleAlerts.length - 1})` : ""}
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>
              {isEn ? active.titleEn : active.titleTh}
            </Text>
          </View>
          <TouchableOpacity onPress={handleDismiss} style={styles.closeBtn}>
            <X size={16} color={colors.muted} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.msg, { color: colors.muted }]}>
          {isEn ? active.messageEn : active.messageTh}
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.snoozeBtn,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
            onPress={handleSnooze}
          >
            <Clock size={13} color={colors.text} />
            <Text style={[styles.snoozeText, { color: colors.text }]}>
              {isEn ? "Snooze 15m" : "เลื่อน 15 นาที"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.primaryBg }]}
            onPress={handleAction}
          >
            <Text style={[styles.actionText, { color: colors.primaryText }]}>
              {isEn ? active.actionEn : active.actionTh}
            </Text>
            <ArrowRight size={14} color={colors.primaryText} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 76,
    zIndex: 50
  },
  card: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    shadowColor: "#000000",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10
  },
  topRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  kicker: { fontSize: 10, fontFamily: "Sarabun_700Bold", letterSpacing: 0.6 },
  title: { fontSize: 14, fontFamily: "Sarabun_700Bold", marginTop: 1 },
  closeBtn: { padding: 4 },
  msg: { fontSize: 12, lineHeight: 18, marginTop: 8 },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginTop: 12
  },
  snoozeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  snoozeText: { fontSize: 12, fontFamily: "Sarabun_600SemiBold" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  actionText: { fontSize: 12, fontFamily: "Sarabun_700Bold" }
});
