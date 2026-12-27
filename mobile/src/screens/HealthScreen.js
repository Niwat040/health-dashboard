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
import { useAppPreferences } from "../context/AppPreferencesContext";
import { useToast } from "../context/ToastContext";

const SUGAR_TYPES = ["FBS", "RBS", "PPBS", "HbA1c"];
const MOODS = [
  { id: "Happy", th: "อารมณ์ดี", en: "Happy" },
  { id: "Calm", th: "สงบ", en: "Calm" },
  { id: "Neutral", th: "ปกติ", en: "Neutral" },
  { id: "Stressed", th: "เครียด", en: "Stressed" },
  { id: "Anxious", th: "กังวล", en: "Anxious" },
  { id: "Sad", th: "เศร้า", en: "Sad" }
];

export default function HealthScreen() {
  const { colors, isEn } = useAppPreferences();
  const { showToast } = useToast();
  const [mode, setMode] = useState("physical");

  const [weight, setWeight] = useState("");
  const [bmi, setBmi] = useState("");
  const [systolicBP, setSystolicBP] = useState("");
  const [diastolicBP, setDiastolicBP] = useState("");
  const [bloodSugar, setBloodSugar] = useState("");
  const [bloodSugarType, setBloodSugarType] = useState("FBS");
  const [heartRate, setHeartRate] = useState("");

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
      const msg = isEn
        ? "Physical health record saved."
        : "บันทึกข้อมูลสุขภาพกายเรียบร้อยแล้ว";
      setStatus(msg);
      showToast({
        title: isEn ? "Saved!" : "บันทึกสำเร็จ",
        description: msg,
        type: "success"
      });
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        (isEn ? "Failed to save record." : "ไม่สามารถบันทึกข้อมูลได้");
      setStatus(errMsg);
      showToast({
        title: isEn ? "Save failed" : "บันทึกไม่สำเร็จ",
        description: errMsg,
        type: "error"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMental = async () => {
    if (phq9 === "" || st5 === "") {
      setStatus(
        isEn
          ? "Please enter both PHQ-9 and ST-5 scores."
          : "กรุณากรอกคะแนน PHQ-9 และ ST-5"
      );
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
      const msg = isEn
        ? "Mental health assessment saved."
        : "บันทึกผลประเมินสุขภาพจิตเรียบร้อยแล้ว";
      setStatus(msg);
      showToast({
        title: isEn ? "Saved!" : "บันทึกสำเร็จ",
        description: msg,
        type: "success"
      });
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        (isEn ? "Failed to save mental health record." : "ไม่สามารถบันทึกข้อมูลสุขภาพจิตได้");
      setStatus(errMsg);
      showToast({
        title: isEn ? "Save failed" : "บันทึกไม่สำเร็จ",
        description: errMsg,
        type: "error"
      });
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      color: colors.text
    }
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.sub, { color: colors.muted }]}>
        {isEn
          ? "Synced automatically with your Web Dashboard"
          : "ข้อมูลจะซิงก์กับ Web Dashboard โดยอัตโนมัติ"}
      </Text>

      {/* Mode Switcher */}
      <View
        style={[
          styles.tabs,
          { backgroundColor: colors.card, borderColor: colors.border }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tab,
            mode === "physical" && { backgroundColor: colors.primaryBg }
          ]}
          onPress={() => {
            setMode("physical");
            setStatus("");
          }}
        >
          <Text
            style={[
              styles.tabText,
              { color: mode === "physical" ? colors.primaryText : colors.muted }
            ]}
          >
            {isEn ? "Physical" : "สุขภาพกาย"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            mode === "mental" && { backgroundColor: colors.primaryBg }
          ]}
          onPress={() => {
            setMode("mental");
            setStatus("");
          }}
        >
          <Text
            style={[
              styles.tabText,
              { color: mode === "mental" ? colors.primaryText : colors.muted }
            ]}
          >
            {isEn ? "Mental (PHQ-9 / ST-5)" : "สุขภาพจิต (PHQ-9 / ST-5)"}
          </Text>
        </TouchableOpacity>
      </View>

      {mode === "physical" ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
        >
          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Weight (kg)" : "น้ำหนัก (kg)"}
          </Text>
          <TextInput
            style={inputStyle}
            keyboardType="decimal-pad"
            placeholder="65.0"
            placeholderTextColor={colors.muted}
            value={weight}
            onChangeText={setWeight}
          />

          <Text style={[styles.label, { color: colors.muted }]}>BMI (kg/m²)</Text>
          <TextInput
            style={inputStyle}
            keyboardType="decimal-pad"
            placeholder="22.5"
            placeholderTextColor={colors.muted}
            value={bmi}
            onChangeText={setBmi}
          />

          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Systolic BP (mmHg)" : "ความดันตัวบน SBP (mmHg)"}
          </Text>
          <TextInput
            style={inputStyle}
            keyboardType="number-pad"
            placeholder="120"
            placeholderTextColor={colors.muted}
            value={systolicBP}
            onChangeText={setSystolicBP}
          />

          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Diastolic BP (mmHg)" : "ความดันตัวล่าง DBP (mmHg)"}
          </Text>
          <TextInput
            style={inputStyle}
            keyboardType="number-pad"
            placeholder="80"
            placeholderTextColor={colors.muted}
            value={diastolicBP}
            onChangeText={setDiastolicBP}
          />

          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Blood Sugar Type" : "ชนิดน้ำตาลในเลือด"}
          </Text>
          <View style={styles.pillRow}>
            {SUGAR_TYPES.map((st) => (
              <TouchableOpacity
                key={st}
                style={[
                  styles.pill,
                  {
                    backgroundColor:
                      bloodSugarType === st ? colors.primaryBg : colors.surface,
                    borderColor:
                      bloodSugarType === st ? colors.primaryBg : colors.border
                  }
                ]}
                onPress={() => setBloodSugarType(st)}
              >
                <Text
                  style={[
                    styles.pillText,
                    {
                      color:
                        bloodSugarType === st ? colors.primaryText : colors.muted
                    }
                  ]}
                >
                  {st}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Blood Sugar" : "ค่าน้ำตาล"} (
            {bloodSugarType === "HbA1c" ? "%" : "mg/dL"})
          </Text>
          <TextInput
            style={inputStyle}
            keyboardType="decimal-pad"
            placeholder={bloodSugarType === "HbA1c" ? "5.6" : "95"}
            placeholderTextColor={colors.muted}
            value={bloodSugar}
            onChangeText={setBloodSugar}
          />

          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Heart Rate (BPM)" : "อัตราการเต้นหัวใจ (BPM)"}
          </Text>
          <TextInput
            style={inputStyle}
            keyboardType="number-pad"
            placeholder="75"
            placeholderTextColor={colors.muted}
            value={heartRate}
            onChangeText={setHeartRate}
          />

          {status ? (
            <Text style={[styles.status, { color: colors.mint }]}>{status}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primaryBg }]}
            onPress={handleSavePhysical}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.primaryText }]}>
                {isEn ? "Save Physical Record" : "บันทึกสุขภาพกาย"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
        >
          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "PHQ-9 Score (0–27)" : "คะแนน PHQ-9 (0–27)"}
          </Text>
          <TextInput
            style={inputStyle}
            keyboardType="number-pad"
            placeholder="0 – 27"
            placeholderTextColor={colors.muted}
            value={phq9}
            onChangeText={setPhq9}
          />

          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "ST-5 Score (0–15)" : "คะแนน ST-5 (0–15)"}
          </Text>
          <TextInput
            style={inputStyle}
            keyboardType="number-pad"
            placeholder="0 – 15"
            placeholderTextColor={colors.muted}
            value={st5}
            onChangeText={setSt5}
          />

          <Text style={[styles.label, { color: colors.muted }]}>
            {isEn ? "Mood" : "อารมณ์โดยรวม"}
          </Text>
          <View style={styles.pillRow}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.pill,
                  {
                    backgroundColor:
                      mood === m.id ? colors.lavender : colors.surface,
                    borderColor: mood === m.id ? colors.lavender : colors.border
                  }
                ]}
                onPress={() => setMood(m.id)}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: mood === m.id ? "#0A110E" : colors.muted }
                  ]}
                >
                  {isEn ? m.en : m.th}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {status ? (
            <Text style={[styles.status, { color: colors.mint }]}>{status}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primaryBg }]}
            onPress={handleSaveMental}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.primaryText }]}>
                {isEn ? "Save Mental Assessment" : "บันทึกผลประเมินสุขภาพจิต"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontFamily: "Sarabun_700Bold" },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 14 },
  tabs: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 16,
    padding: 4,
    marginBottom: 16
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  tabText: { fontSize: 13, fontFamily: "Sarabun_700Bold" },
  card: { borderWidth: 1, borderRadius: 28, padding: 20 },
  label: { fontSize: 12, fontFamily: "Sarabun_600SemiBold", marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15
  },
  pillRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 2 },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  pillText: { fontSize: 12, fontFamily: "Sarabun_700Bold" },
  status: { marginTop: 14, fontSize: 13, fontFamily: "Sarabun_600SemiBold" },
  button: {
    marginTop: 18,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center"
  },
  buttonText: { fontSize: 15, fontFamily: "Sarabun_700Bold" }
});
