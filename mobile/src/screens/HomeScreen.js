import { useEffect, useState, useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { Heart, Scale, Activity, Gauge } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import api from "../config/api";
import { calculateTrafficColor } from "../utils/pingpongRule";

const COLOR_BADGE = {
  white: { bg: "#FFFFFF", text: "#334155", border: "#CBD5E1", label: "White" },
  lightGreen: { bg: "#DCFCE7", text: "#166534", border: "#86EFAC", label: "Light Green" },
  darkGreen: { bg: "#BBF7D0", text: "#14532D", border: "#16A34A", label: "Dark Green" },
  yellow: { bg: "#FEF9C3", text: "#854D0E", border: "#FACC15", label: "Yellow" },
  orange: { bg: "#FFEDD5", text: "#9A3412", border: "#F97316", label: "Orange" },
  red: { bg: "#FEE2E2", text: "#991B1B", border: "#DC2626", label: "Red" },
  black: { bg: "#27272A", text: "#FFFFFF", border: "#18181B", label: "Black" },
  unknown: { bg: "#F1F5F9", text: "#475569", border: "#94A3B8", label: "Not Assessed" }
};

function PingpongRow({ title, status }) {
  const safe = status || { color: "unknown", label: "Not Assessed" };
  const style = COLOR_BADGE[safe.color] || COLOR_BADGE.unknown;

  return (
    <View style={styles.pingpongRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.pingpongTitle}>{title}</Text>
        <Text style={styles.pingpongSub} numberOfLines={2}>
          {safe.label || "Not Assessed"}
        </Text>
      </View>
      <View
        style={[
          styles.badge,
          { backgroundColor: style.bg, borderColor: style.border }
        ]}
      >
        <Text style={[styles.badgeText, { color: style.text }]}>
          {style.label}
        </Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLatest = useCallback(async () => {
    try {
      const res = await api.get("/health");
      const list = Array.isArray(res.data) ? res.data : [];
      if (list.length > 0) {
        const sorted = [...list].sort(
          (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
        );
        setLatest(sorted[sorted.length - 1]);
      } else {
        setLatest(null);
      }
    } catch {
      setLatest(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadLatest();
  }, [loadLatest]);

  const onRefresh = () => {
    setRefreshing(true);
    loadLatest();
  };

  const traffic = useMemo(() => calculateTrafficColor(latest), [latest]);

  const bpText =
    latest?.systolicBP && latest?.diastolicBP
      ? `${latest.systolicBP}/${latest.diastolicBP}`
      : latest?.bloodPressure || "—";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Text style={styles.greeting}>สวัสดี, {user?.name || "ผู้ใช้งาน"}</Text>
      <Text style={styles.sub}>ภาพรวมสุขภาพล่าสุดของคุณ (ดึงลงเพื่อรีเฟรช)</Text>

      {/* Heart Rate Ring Card */}
      <View style={styles.ringCard}>
        <View style={styles.ring}>
          <Heart size={20} color="#EF4444" fill="#EF4444" />
          <Text style={styles.bpmValue}>{latest?.heartRate ?? "—"}</Text>
          <Text style={styles.bpmUnit}>BPM</Text>
        </View>
        <Text style={styles.ringCaption}>
          อัตราการเต้นหัวใจล่าสุด (พร้อมรับค่าเรียลไทม์จาก Smartwatch)
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 24 }} />
      ) : (
        <>
          <View style={styles.grid}>
            <View style={styles.kpiCard}>
              <Scale size={18} color="#2563EB" />
              <Text style={styles.kpiLabel}>น้ำหนัก</Text>
              <Text style={styles.kpiValue}>
                {latest?.weight ? `${latest.weight} kg` : "—"}
              </Text>
            </View>

            <View style={styles.kpiCard}>
              <Activity size={18} color="#10B981" />
              <Text style={styles.kpiLabel}>BMI</Text>
              <Text style={styles.kpiValue}>{latest?.bmi ?? "—"}</Text>
            </View>

            <View style={[styles.kpiCard, styles.kpiFull]}>
              <Gauge size={18} color="#EF4444" />
              <Text style={styles.kpiLabel}>ความดันโลหิต (mmHg)</Text>
              <Text style={styles.kpiValue}>{bpText}</Text>
            </View>
          </View>

          {/* 7-Color Pingpong Traffic Light Card */}
          <View style={styles.pingpongCard}>
            <Text style={styles.cardHeading}>ปิงปองจราจรชีวิต 7 สี</Text>
            <Text style={styles.cardNote}>
              ประเมินน้ำตาลอดอาหาร (FBS) และความดันโลหิตแยกกัน ไม่ใช่การวินิจฉัยโรค
            </Text>
            <PingpongRow title="น้ำตาลในเลือด (FBS)" status={traffic.fbs} />
            <PingpongRow title="ความดันโลหิต (BP)" status={traffic.bloodPressure} />
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F8" },
  content: { padding: 20, paddingBottom: 40 },
  greeting: { fontSize: 24, fontWeight: "700", color: "#0F172A" },
  sub: { fontSize: 13, color: "#64748B", marginTop: 4, marginBottom: 20 },
  ringCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
    elevation: 2
  },
  ring: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 6,
    borderColor: "#A3E635",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7FEE7"
  },
  bpmValue: { fontSize: 32, fontWeight: "800", color: "#0F172A", marginTop: 4 },
  bpmUnit: { fontSize: 12, fontWeight: "600", color: "#64748B" },
  ringCaption: { fontSize: 12, color: "#64748B", marginTop: 14, textAlign: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  kpiCard: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    elevation: 2
  },
  kpiFull: { minWidth: "100%" },
  kpiLabel: { fontSize: 12, color: "#64748B", marginTop: 8 },
  kpiValue: { fontSize: 22, fontWeight: "700", color: "#0F172A", marginTop: 4 },
  pingpongCard: {
    marginTop: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    elevation: 2
  },
  cardHeading: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  cardNote: { fontSize: 11, color: "#64748B", marginTop: 4, marginBottom: 12 },
  pingpongRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 12,
    marginBottom: 8
  },
  pingpongTitle: { fontSize: 13, fontWeight: "700", color: "#0F172A" },
  pingpongSub: { fontSize: 12, color: "#64748B", marginTop: 2 },
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  badgeText: { fontSize: 11, fontWeight: "700" }
});
