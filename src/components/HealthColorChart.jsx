import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useHealth } from "../context/HealthContext";
import { border, surfaceMuted, text } from "../design/designTokens";
import { Card, Badge, SectionTitle } from "./ui";

export default function HealthColorChart() {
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
          {isEn ? "Loading risk factor data..." : "กำลังโหลดข้อมูลปัจจัยเสี่ยง..."}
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

  const riskFactors = [];
  if (Number(latest.bmi) >= 25) {
    riskFactors.push(isEn ? "High BMI" : "ค่า BMI สูงกว่าเกณฑ์");
  }
  if (
    Number(latest.systolicBP) >= 140 ||
    Number(latest.diastolicBP) >= 90 ||
    Number(latest.bloodPressure) >= 140
  ) {
    riskFactors.push(isEn ? "High Blood Pressure" : "ความดันโลหิตสูง");
  }
  if (latest.bloodSugarType === "FBS" && Number(latest.bloodSugar) >= 126) {
    riskFactors.push(isEn ? "High Fasting Blood Sugar (FBS)" : "น้ำตาลอดอาหาร (FBS) สูง");
  }
  if (Number(latest.heartRate) > 100) {
    riskFactors.push(isEn ? "High Heart Rate" : "อัตราการเต้นหัวใจสูง");
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <SectionTitle title={isEn ? "Risk Factors" : "ปัจจัยเสี่ยงสุขภาพ"} />
        <Badge
          className={
            riskFactors.length === 0
              ? darkMode
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-emerald-100 text-emerald-700"
              : darkMode
                ? "bg-red-500/15 text-red-300"
                : "bg-red-100 text-red-700"
          }
        >
          {riskFactors.length === 0
            ? isEn
              ? "Low Risk"
              : "ความเสี่ยงต่ำ"
            : isEn
              ? "Attention"
              : "ควรติดตาม"}
        </Badge>
      </div>

      {riskFactors.length === 0 ? (
        <p
          className={`mt-5 rounded-2xl border p-4 text-sm ${
            darkMode
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {isEn
            ? "No elevated risk factors in your latest record."
            : "ไม่พบปัจจัยเสี่ยงที่สูงกว่าเกณฑ์ในบันทึกล่าสุด"}
        </p>
      ) : (
        <ul className="mt-5 space-y-2.5">
          {riskFactors.map((item, index) => (
            <li
              key={index}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-sm ${border(
                darkMode
              )} ${surfaceMuted(darkMode)} ${text.primary(darkMode)}`}
            >
              <span className="text-red-500 text-base" aria-hidden="true">
                ●
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
