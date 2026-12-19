import { useHealth } from "../context/HealthContext";

import {
  Card,
  Badge,
  SectionTitle
} from "./ui";

export default function RiskSummaryCard() {
  const { records, loading } = useHealth();

  if (loading) {
    return (
      <Card>
        Loading risk data...
      </Card>
    );
  }

  if (records.length === 0) {
    return null;
  }

  const latest =
    records[records.length - 1];

  const risks = [];

  // BMI
  if (latest.bmi >= 30) {
    risks.push(
      "BMI is in the high-risk range"
    );
  } else if (latest.bmi >= 25) {
    risks.push(
      "BMI is above the recommended range"
    );
  }

  // Blood Pressure
  const bp =
    Number(latest.bloodPressure);

  if (bp >= 160) {
    risks.push(
      "Very high blood pressure"
    );
  } else if (bp >= 140) {
    risks.push(
      "Blood pressure requires monitoring"
    );
  }

  // Blood Sugar
  if (latest.bloodSugar >= 126) {
    risks.push(
      "High blood glucose level"
    );
  } else if (latest.bloodSugar >= 100) {
    risks.push(
      "Blood glucose level requires monitoring"
    );
  }

  // Heart Rate
  if (latest.heartRate > 100) {
    risks.push(
      "High heart rate"
    );
  }

  return (
    <Card>
      <div className="
        flex
        justify-between
        items-start
      ">
        <SectionTitle
          title="Risk Summary"
          subtitle="Current health risk factors"
        />

        <Badge
          className={`
            ${risks.length === 0
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
            }
          `}
        >
          {
            risks.length === 0
              ? "Low Risk"
              : "Attention"
          }
        </Badge>
      </div>

      {
        risks.length === 0
          ? (
            <p className="
              mt-5
              rounded-xl
              bg-green-50
              p-4
              text-green-700
            ">
              No significant risk factors detected.
            </p>
          )
          : (
            <ul className="
              mt-5
              space-y-3
            ">
              {
                risks.map((risk, index) => (
                  <li
                    key={index}
                    className="
                      flex
                      items-center
                      gap-3
                      rounded-xl
                      bg-red-50
                      p-3
                      text-slate-700
                    "
                  >
                    <span
                      className="
                        text-red-500
                        text-lg
                      "
                    >
                      ●
                    </span>

                    {risk}
                  </li>
                ))
              }
            </ul>
          )
      }
    </Card>
  );
}