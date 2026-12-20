import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useHealth } from "../context/HealthContext";
import { text } from "../design/designTokens";
import { Card, Badge, SectionTitle } from "./ui";

export default function RiskSummaryCard() {
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";
  const { records, loading } = useHealth();

  const latest = useMemo(() => {
    if (!records || records.length === 0) return null;
    const sorted = [...records].sort(
      (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
    );
    return sorted[sorted.length - 1];
  }, [records]);

  if (loading) {
    return (
      <Card>
        <p className={`text-sm ${text.muted(darkMode)}`}>
          {isEn ? "Loading risk data..." : "กำลังโหลดสรุปความเสี่ยง..."}
        </p>
      </Card>
    );
  }

  if (!latest) {
    return (
      <Card>
        <p className={`text-sm ${text.muted(darkMode)}`}>
          {isEn ? "No health records available." : "ยังไม่มีข้อมูลสุขภาพ"}
        </p>
      </Card>
    );
  }

  const risks = [];

  if (Number(latest.bmi) >= 30) {
    risks.push(isEn ? "BMI is in the high-risk range" : "ค่า BMI อยู่ในเกณฑ์เสี่ยงสูง");
  } else if (Number(latest.bmi) >= 25) {
    risks.push(isEn ? "BMI is above the recommended range" : "ค่า BMI สูงกว่าเกณฑ์แนะนำ");
  }

  const sbp = Number(latest.systolicBP);
  const dbp = Number(latest.diastolicBP);
  const legacyBp = Number(latest.bloodPressure);
  if (sbp >= 160 || dbp >= 100 || legacyBp >= 160) {
    risks.push(isEn ? "Very high blood pressure" : "ความดันโลหิตสูงมาก");
  } else if (sbp >= 140 || dbp >= 90 || legacyBp >= 140) {
    risks.push(isEn ? "Blood pressure requires monitoring" : "ความดันโลหิตควรติดตามใกล้ชิด");
  }

  if (latest.bloodSugarType === "FBS" && Number(latest.bloodSugar) >= 126) {
    risks.push(isEn ? "High fasting blood glucose (FBS)" : "ค่าน้ำตาลอดอาหาร (FBS) สูง");
  } else if (latest.bloodSugarType === "FBS" && Number(latest.bloodSugar) > 100) {
    risks.push(
      isEn
        ? "Fasting blood glucose requires monitoring"
        : "ค่าน้ำตาลอดอาหาร (FBS) อยู่ในเกณฑ์เฝ้าระวัง"
    );
  }

  if (Number(latest.heartRate) > 100) {
    risks.push(isEn ? "High heart rate" : "อัตราการเต้นหัวใจสูงกว่าปกติ");
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <SectionTitle
          title={isEn ? "Risk Summary" : "สรุปความเสี่ยง"}
          subtitle={isEn ? "Current health risk factors" : "ปัจจัยเสี่ยงจากบันทึกล่าสุด"}
        />

        <Badge
          className={
            risks.length === 0
              ? darkMode
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-emerald-100 text-emerald-700"
              : darkMode
                ? "bg-red-500/15 text-red-300"
                : "bg-red-100 text-red-700"
          }
        >
          {risks.length === 0
            ? isEn
              ? "Low Risk"
              : "ความเสี่ยงต่ำ"
            : isEn
              ? "Attention"
              : "ควรติดตาม"}
        </Badge>
      </div>

      {risks.length === 0 ? (
        <p
          className={`mt-5 rounded-2xl border p-4 text-sm ${
            darkMode
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {isEn
            ? "No significant risk factors detected."
            : "ไม่พบปัจจัยเสี่ยงที่ต้องเฝ้าระวังในขณะนี้"}
        </p>
      ) : (
        <ul className="mt-5 space-y-2.5">
          {risks.map((risk, index) => (
            <li
              key={index}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-sm ${
                darkMode
                  ? "border-red-500/20 bg-red-500/10 text-red-200"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <span className="text-red-500 text-base" aria-hidden="true">
                ●
              </span>
              <span>{risk}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
