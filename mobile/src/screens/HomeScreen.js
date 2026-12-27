import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Svg, { Circle, Line, Rect } from "react-native-svg";
import { Bell, Heart, Smile, UserRound } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { useAppPreferences } from "../context/AppPreferencesContext";
import api from "../config/api";
import { calculateTrafficColor } from "../utils/pingpongRule";

function buildWeekStrip(isEn) {
  const today = new Date();
  const days = [];
  const dayNamesEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayNamesTh = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

  for (let offset = -3; offset <= 3; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    days.push({
      key: d.toISOString().split("T")[0],
      dayName: isEn ? dayNamesEn[d.getDay()] : dayNamesTh[d.getDay()],
      dateNum: d.getDate(),
      isToday: offset === 0
    });
  }
  return days;
}

// วงแหวน Concentric Radial 3 สี (Mint / Soft Yellow / Lavender) สไตล์หน้ากลางในรูป Reference
function ConcentricWellnessRing({ bpm, phq9, st5, colors }) {
  const size = 148;
  const cx = size / 2;
  const cy = size / 2;

  const rings = [
    {
      r: 60,
      stroke: colors.mint,
      pct: bpm ? Math.min(1, Math.max(0.2, bpm / 140)) : 0.15
    },
    {
      r: 46,
      stroke: colors.yellow,
      pct: phq9 !== null ? Math.min(1, Math.max(0.15, 1 - phq9 / 27)) : 0.15
    },
    {
      r: 32,
      stroke: colors.lavender,
      pct: st5 !== null ? Math.min(1, Math.max(0.15, 1 - st5 / 15)) : 0.15
    }
  ];

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        {rings.map((ring, idx) => {
          const circumference = 2 * Math.PI * ring.r;
          const dashOffset = circumference * (1 - ring.pct);
          return (
            <React.Fragment key={idx}>
              <Circle
                cx={cx}
                cy={cy}
                r={ring.r}
                stroke={colors.surface}
                strokeWidth={9}
                fill="none"
              />
              <Circle
                cx={cx}
                cy={cy}
                r={ring.r}
                stroke={ring.stroke}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={dashOffset}
                rotation="-90"
                origin={`${cx}, ${cy}`}
                fill="none"
              />
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={styles.ringCenterText}>
        <Heart size={14} color="#F87171" fill="#F87171" />
        <Text style={[styles.ringBpm, { color: colors.text }]}>{bpm ?? "—"}</Text>
        <Text style={[styles.ringUnit, { color: colors.muted }]}>BPM</Text>
      </View>
    </View>
  );
}

// กราฟจุดแนวตั้งสำหรับ Weight (สไตล์การ์ดขวาบนในรูป Reference)
function WeightDotChart({ records, colors }) {
  const pts = records
    .filter((r) => typeof r.weight === "number" || Number.isFinite(Number(r.weight)))
    .slice(-5)
    .map((r) => Number(r.weight));

  if (pts.length === 0) {
    return (
      <Text style={{ fontSize: 11, color: colors.muted, marginTop: 18 }}>
        —
      </Text>
    );
  }

  const min = Math.min(...pts) - 2;
  const max = Math.max(...pts) + 2;
  const range = max - min || 1;
  const w = 128;
  const h = 64;

  return (
    <Svg width={w} height={h} style={{ marginTop: 10 }}>
      {pts.map((val, i) => {
        const x = 14 + (i * (w - 28)) / Math.max(1, pts.length - 1);
        const y = h - 10 - ((val - min) / range) * (h - 20);
        const isLast = i === pts.length - 1;
        return (
          <React.Fragment key={i}>
            <Line
              x1={x}
              y1={8}
              x2={x}
              y2={h - 6}
              stroke={colors.surface}
              strokeWidth={1.5}
              strokeDasharray="2 3"
            />
            <Circle
              cx={x}
              cy={y}
              r={isLast ? 5 : 3.5}
              fill={isLast ? colors.mint : "#567065"}
            />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

// กราฟแท่งสี Lavender โค้งมน (สไตล์การ์ดซ้ายล่าง "Growth" ในรูป Reference)
function LavenderBarChart({ mentalRecords, colors }) {
  const items = mentalRecords.slice(-4);
  const w = 128;
  const h = 68;
  const barW = 20;

  return (
    <Svg width={w} height={h} style={{ marginTop: 10 }}>
      {[0, 1, 2, 3].map((idx) => {
        const rec = items[idx];
        const x = 6 + idx * 30;
        const pct = rec ? Math.min(1, Math.max(0.2, (Number(rec.phq9) + 3) / 30)) : 0.12;
        const barH = Math.round((h - 10) * pct);
        return (
          <React.Fragment key={idx}>
            <Rect
              x={x}
              y={4}
              width={barW}
              height={h - 8}
              rx={7}
              fill={colors.surface}
            />
            <Rect
              x={x}
              y={h - 4 - barH}
              width={barW}
              height={barH}
              rx={7}
              fill={rec ? colors.lavender : "#24352E"}
            />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

// การ์ด Dot Matrix (สไตล์การ์ดซ้ายบนในรูป Reference)
function RecordDotMatrix({ count, colors }) {
  const totalDots = 20;
  const lit = Math.min(totalDots, count);
  return (
    <View style={styles.dotGrid}>
      {Array.from({ length: totalDots }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor:
                i < lit ? "#FFFFFF" : "rgba(255,255,255,0.22)"
            }
          ]}
        />
      ))}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { colors, isEn, darkMode } = useAppPreferences();
  const [records, setRecords] = useState([]);
  const [mentalRecords, setMentalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [hRes, mRes] = await Promise.all([
        api.get("/health"),
        api.get("/mental-health")
      ]);
      const hList = Array.isArray(hRes.data)
        ? [...hRes.data].sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0))
        : [];
      const mList = Array.isArray(mRes.data)
        ? [...mRes.data].sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0))
        : [];
      setRecords(hList);
      setMentalRecords(mList);
    } catch {
      setRecords([]);
      setMentalRecords([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const week = useMemo(() => buildWeekStrip(isEn), [isEn]);
  const latest = records.length > 0 ? records[records.length - 1] : null;
  const latestMental =
    mentalRecords.length > 0 ? mentalRecords[mentalRecords.length - 1] : null;
  const traffic = useMemo(() => calculateTrafficColor(latest), [latest]);

  const bpText =
    latest?.systolicBP && latest?.diastolicBP
      ? `${latest.systolicBP}/${latest.diastolicBP}`
      : latest?.bloodPressure || "—";

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.mint}
        />
      }
    >
      {/* Top Header (Avatar Left + Bell Right) */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={[styles.circleBtn, { backgroundColor: colors.surface }]}
          onPress={() => navigation.navigate("CareProfile")}
        >
          <UserRound size={18} color={colors.mint} />
        </TouchableOpacity>

        <View style={{ alignItems: "center" }}>
          <Text style={[styles.hello, { color: colors.muted }]}>
            {isEn ? `Hello, ${user?.name || "User"}` : `สวัสดี, ${user?.name || "ผู้ใช้งาน"}`}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.circleBtn, { backgroundColor: colors.surface }]}
          onPress={() => navigation.navigate("CareProfile")}
        >
          <Bell size={18} color={colors.text} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.headline, { color: colors.text }]}>
        {isEn ? "How're You Today?" : "วันนี้สุขภาพเป็นอย่างไรบ้าง?"}
      </Text>

      {/* 7-Day Horizontal Calendar Strip (Soft Yellow Active Pill) */}
      <View style={styles.weekRow}>
        {week.map((day) => (
          <View key={day.key} style={styles.dayCol}>
            <View
              style={[
                styles.dayPill,
                day.isToday && { backgroundColor: colors.yellow }
              ]}
            >
              <Text
                style={[
                  styles.dayName,
                  { color: day.isToday ? "#0A110E" : colors.muted }
                ]}
              >
                {day.dayName}
              </Text>
              <Text
                style={[
                  styles.dayNum,
                  { color: day.isToday ? "#0A110E" : colors.text }
                ]}
              >
                {day.dateNum}
              </Text>
            </View>
            <View
              style={[
                styles.moodDot,
                {
                  backgroundColor: day.isToday
                    ? colors.lavender
                    : colors.surface
                }
              ]}
            >
              <Smile
                size={13}
                color={day.isToday ? "#0A110E" : colors.muted}
              />
            </View>
          </View>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.mint}
          style={{ marginTop: 32 }}
        />
      ) : (
        <>
          {/* 2x2 Bento Grid (Matches Reference Left Screen) */}
          <View style={styles.bentoGrid}>
            {/* Top-Left: Forest-Mint Gradient Card + Dot Matrix */}
            <View
              style={[
                styles.bentoCard,
                {
                  backgroundColor: darkMode ? "#26463B" : "#1D4ED8",
                  borderColor: "rgba(168,230,207,0.22)"
                }
              ]}
            >
              <Text style={styles.bentoLightLabel}>
                {isEn ? "Health Logs" : "บันทึกสุขภาพ"}
              </Text>
              <Text style={styles.bentoLightBig}>
                {records.length}
                <Text style={styles.bentoLightSub}>
                  {isEn ? " logs" : " ครั้ง"}
                </Text>
              </Text>
              <RecordDotMatrix count={records.length} colors={colors} />
            </View>

            {/* Top-Right: Weight Overview + Vertical Dot Chart */}
            <View
              style={[
                styles.bentoCard,
                { backgroundColor: colors.card, borderColor: colors.border }
              ]}
            >
              <Text style={[styles.bentoLabel, { color: colors.muted }]}>
                {isEn ? "Health Overview" : "น้ำหนักล่าสุด"}
              </Text>
              <Text style={[styles.bentoBig, { color: colors.text }]}>
                {latest?.weight ? `${latest.weight}` : "—"}
                <Text style={[styles.bentoUnit, { color: colors.muted }]}>
                  {" "}kg
                </Text>
              </Text>
              <WeightDotChart records={records} colors={colors} />
            </View>

            {/* Bottom-Left: Mental Health + Lavender Rounded Bar Chart */}
            <View
              style={[
                styles.bentoCard,
                { backgroundColor: colors.card, borderColor: colors.border }
              ]}
            >
              <Text style={[styles.bentoLabel, { color: colors.muted }]}>
                {isEn ? "PHQ-9 / ST-5" : "สุขภาพจิต"}
              </Text>
              <Text style={[styles.bentoBig, { color: colors.text }]}>
                {latestMental ? `${latestMental.phq9}/${latestMental.st5}` : "—"}
              </Text>
              <LavenderBarChart mentalRecords={mentalRecords} colors={colors} />
            </View>

            {/* Bottom-Right: Blood Pressure + BMI */}
            <View
              style={[
                styles.bentoCard,
                { backgroundColor: colors.card, borderColor: colors.border }
              ]}
            >
              <Text style={[styles.bentoLabel, { color: colors.muted }]}>
                {isEn ? "BP & BMI" : "ความดัน & BMI"}
              </Text>
              <Text style={[styles.bentoBig, { color: colors.yellow }]}>
                {bpText}
              </Text>
              <Text style={[styles.bentoSmall, { color: colors.muted }]}>
                mmHg
              </Text>
              <View style={[styles.bmiPill, { backgroundColor: colors.surface }]}>
                <Text style={[styles.bmiPillText, { color: colors.mint }]}>
                  BMI {latest?.bmi ?? "—"}
                </Text>
              </View>
            </View>
          </View>

          {/* Concentric 3-Color Wellness Ring Card (Matches Reference Center Screen) */}
          <View
            style={[
              styles.overviewCard,
              { backgroundColor: colors.card, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.sectionHeading, { color: colors.text }]}>
              {isEn ? "Wellness Rings" : "วงแหวนภาพรวมสุขภาพ"}
            </Text>

            <View style={{ marginVertical: 14 }}>
              <ConcentricWellnessRing
                bpm={latest?.heartRate ?? null}
                phq9={latestMental ? Number(latestMental.phq9) : null}
                st5={latestMental ? Number(latestMental.st5) : null}
                colors={colors}
              />
            </View>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.mint }]} />
                <Text style={[styles.legendText, { color: colors.muted }]}>
                  {isEn ? "Heart Rate" : "ชีพจร"}
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.yellow }]} />
                <Text style={[styles.legendText, { color: colors.muted }]}>
                  PHQ-9
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.lavender }]} />
                <Text style={[styles.legendText, { color: colors.muted }]}>
                  ST-5
                </Text>
              </View>
            </View>
          </View>

          {/* 7-Color Pingpong Summary Bar */}
          <View
            style={[
              styles.pingpongCard,
              { backgroundColor: colors.card, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.sectionHeading, { color: colors.text }]}>
              {isEn ? "7-Color Pingpong Status" : "ปิงปองจราจรชีวิต 7 สี"}
            </Text>
            <View style={[styles.ppRow, { backgroundColor: colors.surface }]}>
              <Text style={[styles.ppLabel, { color: colors.text }]}>FBS</Text>
              <Text style={[styles.ppVal, { color: colors.mint }]}>
                {traffic.fbs?.color === "unknown"
                  ? isEn
                    ? "Not Assessed"
                    : "ยังไม่ได้ประเมิน"
                  : traffic.fbs?.color}
              </Text>
            </View>
            <View style={[styles.ppRow, { backgroundColor: colors.surface }]}>
              <Text style={[styles.ppLabel, { color: colors.text }]}>
                {isEn ? "Blood Pressure" : "ความดันโลหิต"}
              </Text>
              <Text style={[styles.ppVal, { color: colors.yellow }]}>
                {traffic.bloodPressure?.color === "unknown"
                  ? isEn
                    ? "Not Assessed"
                    : "ยังไม่ได้ประเมิน"
                  : traffic.bloodPressure?.color}
              </Text>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 52, paddingBottom: 40 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center"
  },
  hello: { fontSize: 13, fontFamily: "Sarabun_500Medium" },
  headline: {
    fontSize: 24,
    fontFamily: "Sarabun_700Bold",
    textAlign: "center",
    marginBottom: 16
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18
  },
  dayCol: { alignItems: "center", gap: 6 },
  dayPill: {
    width: 42,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: "center"
  },
  dayName: { fontSize: 11, fontFamily: "Sarabun_600SemiBold" },
  dayNum: { fontSize: 14, fontFamily: "Sarabun_700Bold", marginTop: 2 },
  moodDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  bentoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16
  },
  bentoCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 24,
    padding: 15,
    minHeight: 152,
    justifyContent: "space-between"
  },
  bentoLightLabel: { fontSize: 12, color: "rgba(255,255,255,0.8)", fontFamily: "Sarabun_600SemiBold" },
  bentoLightBig: { fontSize: 26, color: "#FFFFFF", fontFamily: "Sarabun_700Bold", marginTop: 2 },
  bentoLightSub: { fontSize: 13, color: "rgba(255,255,255,0.75)", fontFamily: "Sarabun_400Regular" },
  bentoLabel: { fontSize: 12, fontFamily: "Sarabun_600SemiBold" },
  bentoBig: { fontSize: 24, fontFamily: "Sarabun_700Bold", marginTop: 2 },
  bentoUnit: { fontSize: 12, fontFamily: "Sarabun_400Regular" },
  bentoSmall: { fontSize: 11, marginTop: -2 },
  bmiPill: {
    marginTop: 14,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  bmiPillText: { fontSize: 12, fontFamily: "Sarabun_700Bold" },
  dotGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  overviewCard: {
    borderWidth: 1,
    borderRadius: 28,
    padding: 20,
    alignItems: "center",
    marginBottom: 16
  },
  sectionHeading: { fontSize: 15, fontFamily: "Sarabun_700Bold", alignSelf: "flex-start" },
  ringCenterText: { position: "absolute", alignItems: "center" },
  ringBpm: { fontSize: 22, fontFamily: "Sarabun_700Bold", lineHeight: 26 },
  ringUnit: { fontSize: 10, fontFamily: "Sarabun_600SemiBold" },
  legendRow: { flexDirection: "row", gap: 16, marginTop: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, fontFamily: "Sarabun_600SemiBold" },
  pingpongCard: {
    borderWidth: 1,
    borderRadius: 28,
    padding: 18,
    gap: 8
  },
  ppRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  ppLabel: { fontSize: 13, fontFamily: "Sarabun_600SemiBold" },
  ppVal: { fontSize: 13, fontFamily: "Sarabun_700Bold" }
});
