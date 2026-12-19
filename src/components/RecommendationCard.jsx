import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useHealth } from "../context/HealthContext";

import {
  Card,
  Badge,
  SectionTitle
} from "./ui";

export default function RecommendationCard() {
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const { records, loading } = useHealth();

  if (loading) {
    return (
      <Card>
        {t("recommendations.loading")}
      </Card>
    );
  }

  if (records.length === 0) {
    return (
      <Card>
        {t("recommendations.empty")}
      </Card>
    );
  }

  const latest = records[records.length - 1];

  const recommendations = [];

  if (latest.bmi >= 25) {
    recommendations.push(
      t("recommendations.manageBMI")
    );
  }

  if (Number(latest.bloodPressure) >= 140) {
    recommendations.push(
      t("recommendations.monitorBloodPressure")
    );
  }

  if (latest.bloodSugar >= 126) {
    recommendations.push(
      t("recommendations.manageBloodSugar")
    );
  }

  if (latest.heartRate > 100) {
    recommendations.push(
      t("recommendations.monitorHeartRate")
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      t("recommendations.general")
    );
  }

  return (
    <Card>
      <SectionTitle title={t("recommendations.title")} />

      <div className="mt-4">
        <Badge
          className={`${
            darkMode
              ? "bg-green-900 text-green-300"
              : "bg-green-100 text-green-700"
          }`}
        >
          {t("recommendations.healthyTips")}
        </Badge>
      </div>

      <ul className="mt-5 space-y-3">
        {recommendations.map((item, index) => (
          <li
            key={index}
            className={`flex items-center gap-3 rounded-lg p-3 ${
              darkMode
                ? "bg-zinc-800 text-slate-200"
                : "bg-slate-50 text-slate-700"
            }`}
          >
            <span
              className={`flex items-center justify-center w-6 h-6 rounded-full font-bold ${
                darkMode
                  ? "bg-green-900 text-green-300"
                  : "bg-green-100 text-green-600"
              }`}
            >
              ✓
            </span>

            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}