import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import api from "../config/api";

const SUGAR_TYPES = ["FBS", "RBS", "PPBS", "HbA1c"];
const MOODS = [
  { id: "Happy", label: "อารมณ์ดี" },
  { id: "Calm", label: "สงบ" },
  { id: "Neutral", label: "ปกติ" },
  { id: "Stressed", label: "เครียด" },
  { id: "Anxious", label: "กังวล" },
  { id: "Sad", label: "เศร้า" }
];

export default function HealthScreen() {
  const [mode, setMode] = useState("physical");

  // Physical fields
  const [weight, setWeight] = useState("");
  const [bmi, setBmi] = useState("");
  const [systolicBP, setSystolicBP] = useState("");
  const [diastolicBP, setDiastolicBP] = useState("");
  const [bloodSugar, setBloodSugar] = useState("");
  const [bloodSugarType, setBloodSugarType] = useState("FBS");
  const [heartRate, setHeartRate] = useState("");

  // Mental fields
  const [phq9, setPhq9] = useState("");
  const [st5, setSt5] = useState("");
  const [mood, setMood] = useState("Neutral");

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const handleSavePhysical = async () => {
    try {
      setSaving(true);
      setStatus("");
      await api.post("/health", {
        date: new Date().toISOString().split("T")[0],
        weight: weight ? Number(weight) : undefined,
        bmi: bmi ? Number(bmi) : undefined,
        systolicBP: systolicBP ? Number(systolicBP) : undefined,
        diastolicBP: diastolicBP ? Number(diastolicBP) : undefined,
        bloodSugar: bloodSugar ? Number(bloodSugar) : undefined,
        bloodSugarType: bloodSugar ? bloodSugarType : undefined,
        heartRate: heartRate ? Number(heartRate) : undefined
      });
      setWeight("");
      setBmi("");
      setSystolicBP("");
      setDiastolicBP("");
      setBloodSugar("");
      setHeartRate("");
      setStatus("บันทึกข้อมูลสุขภาพกายเรียบร้อยแล้ว");
    } catch (err) {
      setStatus(err.response?.data?.message || "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMental = async () => {
    if (phq9 === "" || st5 === "") {
      setStatus("กรุณากรอกคะแนน PHQ-9 และ ST-5");
      return;
    }
    try {
      setSaving(true);
      setStatus("");
      await api.post("/mental-health", {
        date: new Date().toISOString().split("T")[0],
        phq9: Number(phq9),
        st5: Number(st5),
        mood
      });
      setPhq9("");
      setSt5("");
      setStatus("บันทึกผลประเมินสุขภาพจิตเรียบร้อยแล้ว");
    } catch (err) {
      setStatus(err.response?.data?.message || "ไม่สามารถบันทึกข้อมูลสุขภาพจิตได้");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>บันทึกสุขภาพ</Text>
      <Text style={styles.sub}>ข้อมูลจะซิงก์กับ Web Dashboard โดยอัตโนมัติ</Text>

      {/* Mode Switcher */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, mode === "physical" && styles.tabActive]}
          onPress={() => {
            setMode("physical");
            setStatus("");
          }}
        >
          <Text style={[styles.tabText, mode === "physical" && styles.tabTextActive]}>
            สุขภาพกาย
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, mode === "mental" && styles.tabActive]}
          onPress={() => {
            setMode("mental");
            setStatus("");
          }}
        >
          <Text style={[styles.tabText, mode === "mental" && styles.tabTextActive]}>
            สุขภาพจิต (PHQ-9 / ST-5)
          </Text>
        </TouchableOpacity>
      </View>

      {mode === "physical" ? (
        <View style={styles.card}>
          <Text style={styles.label}>น้ำหนัก (kg)</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            placeholder="เช่น 65.0"
            value={weight}
            onChangeText={setWeight}
          />

          <Text style={styles.label}>BMI (kg/m²)</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            placeholder="เช่น 22.5"
            value={bmi}
            onChangeText={setBmi}
          />

          <Text style={styles.label}>ความดันตัวบน SBP (mmHg)</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            placeholder="เช่น 120"
            value={systolicBP}
            onChangeText={setSystolicBP}
          />

          <Text style={styles.label}>ความดันตัวล่าง DBP (mmHg)</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            placeholder="เช่น 80"
            value={diastolicBP}
            onChangeText={setDiastolicBP}
          />

          <Text style={styles.label}>ชนิดน้ำตาลในเลือด</Text>
          <View style={styles.pillRow}>
            {SUGAR_TYPES.map((st) => (
              <TouchableOpacity
                key={st}
                style={[styles.pill, bloodSugarType === st && styles.pillActive]}
                onPress={() => setBloodSugarType(st)}
              >
                <Text style={[styles.pillText, bloodSugarType === st && styles.pillTextActive]}>
                  {st}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>
            ค่าน้ำตาล ({bloodSugarType === "HbA1c" ? "%" : "mg/dL"})
          </Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            placeholder={bloodSugarType === "HbA1c" ? "เช่น 5.6" : "เช่น 95"}
            value={bloodSugar}
            onChangeText={setBloodSugar}
          />

          <Text style={styles.label}>อัตราการเต้นหัวใจ (BPM)</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            placeholder="เช่น 75"
            value={heartRate}
            onChangeText={setHeartRate}
          />

          {status ? <Text style={styles.status}>{status}</Text> : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleSavePhysical}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>บันทึกสุขภาพกาย</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.label}>คะแนน PHQ-9 (0–27)</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            placeholder="0 – 27"
            value={phq9}
            onChangeText={setPhq9}
          />

          <Text style={styles.label}>คะแนน ST-5 (0–15)</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            placeholder="0 – 15"
            value={st5}
            onChangeText={setSt5}
          />

          <Text style={styles.label}>อารมณ์โดยรวม</Text>
          <View style={styles.pillRow}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.pill, mood === m.id && styles.pillActive]}
                onPress={() => setMood(m.id)}
              >
                <Text style={[styles.pillText, mood === m.id && styles.pillTextActive]}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {status ? <Text style={styles.status}>{status}</Text> : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleSaveMental}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>บันทึกผลประเมินสุขภาพจิต</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F8" },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: "700", color: "#0F172A" },
  sub: { fontSize: 13, color: "#64748B", marginTop: 4, marginBottom: 14 },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    borderRadius: 14,
    padding: 4,
    marginBottom: 16
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: "center" },
  tabActive: { backgroundColor: "#2563EB" },
  tabText: { fontSize: 13, fontWeight: "600", color: "#475569" },
  tabTextActive: { color: "#FFFFFF" },
  card: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 20, elevation: 2 },
  label: { fontSize: 12, fontWeight: "600", color: "#475569", marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    backgroundColor: "#F8FAFC"
  },
  pillRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 2 },
  pill: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F8FAFC"
  },
  pillActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  pillText: { fontSize: 12, fontWeight: "600", color: "#475569" },
  pillTextActive: { color: "#FFFFFF" },
  status: { marginTop: 14, fontSize: 13, color: "#2563EB", fontWeight: "600" },
  button: {
    marginTop: 18,
    backgroundColor: "#2563EB",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center"
  },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" }
});
