import { calculateTrafficColor } from "../utils/pingpongRule";
import { calculateMentalLevel } from "../utils/mentalHealthRule";
import { calculateOverallHealth } from "../utils/overallHealthRule";
import { useHealth } from "../context/HealthContext";
import { useMentalHealth } from "../context/MentalHealthContext";
import { useTheme } from "../context/ThemeContext";
import { Card } from "../components/ui";

const OVERALL_STYLES = {
  green: {
    light: "bg-green-100 text-green-800",
    dark: "bg-green-950 text-green-200",
  },
  yellow: {
    light: "bg-yellow-100 text-yellow-800",
    dark: "bg-yellow-950 text-yellow-200",
  },
  orange: {
    light: "bg-orange-100 text-orange-800",
    dark: "bg-orange-950 text-orange-200",
  },
  red: {
    light: "bg-red-100 text-red-800",
    dark: "bg-red-950 text-red-200",
  },
  unknown: {
    light: "bg-slate-100 text-slate-700",
    dark: "bg-zinc-800 text-zinc-200",
  },
};

function DetailPanel({ title, children, darkMode }) {
  return (
    <div
      className={`rounded-lg p-4 ${
        darkMode ? "bg-zinc-800" : "bg-slate-50"
      }`}
    >
      <p
        className={`mb-2 text-sm ${
          darkMode ? "text-zinc-400" : "text-slate-500"
        }`}
      >
        {title}
      </p>
      {children}
    </div>
  );
}

function StatusText({ status, darkMode }) {
  return (
    <div>
      <p
        className={`font-semibold ${
          darkMode ? "text-zinc-100" : "text-slate-800"
        }`}
      >
        {status?.label || "Unable to Assess"}
      </p>
      {status?.description && (
        <p
          className={`mt-1 text-sm leading-6 ${
            darkMode ? "text-zinc-300" : "text-slate-600"
          }`}
        >
          {status.description}
        </p>
      )}
    </div>
  );
}

export default function OverallHealthCard() {
  const { darkMode } = useTheme();
  const { records } = useHealth();
  const { latestMentalRecord } = useMentalHealth();

  if (!records || records.length === 0) {
    return null;
  }

  const latest = records[records.length - 1];
  const physical = calculateTrafficColor(latest);

  const mental = latestMentalRecord
    ? calculateMentalLevel(latestMentalRecord)
    : null;

  const overall = calculateOverallHealth(physical, mental);

  const overallStyle =
    OVERALL_STYLES[overall.color] || OVERALL_STYLES.unknown;

  const overallClass = darkMode
    ? overallStyle.dark
    : overallStyle.light;

  return (
    <Card>
      <h2
        className={`text-xl font-bold ${
          darkMode ? "text-zinc-100" : "text-slate-900"
        }`}
      >
        Overall Health Status
      </h2>

      <div className={`mt-4 rounded-xl p-5 ${overallClass}`}>
        <p className="text-xl font-bold">
          {overall.label || "Insufficient Data"}
        </p>
        <p className="mt-2 leading-6">
          {overall.description ||
            "Please record the required health data before assessment."}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <DetailPanel title="Physical Health — FBS" darkMode={darkMode}>
          <StatusText status={physical.fbs} darkMode={darkMode} />
        </DetailPanel>

        <DetailPanel title="Physical Health — Blood Pressure" darkMode={darkMode}>
          <StatusText status={physical.bloodPressure} darkMode={darkMode} />
        </DetailPanel>

        <DetailPanel title="Mental Health" darkMode={darkMode}>
          {mental ? (
            <>
              <p
                className={`font-semibold ${
                  darkMode ? "text-zinc-100" : "text-slate-800"
                }`}
              >
                {mental.label || mental.level || "Assessed"}
              </p>
              {mental.description && (
                <p
                  className={`mt-1 text-sm leading-6 ${
                    darkMode ? "text-zinc-300" : "text-slate-600"
                  }`}
                >
                  {mental.description}
                </p>
              )}
            </>
          ) : (
            <p
              className={`text-sm ${
                darkMode ? "text-zinc-300" : "text-slate-600"
              }`}
            >
              No mental health assessment data available.
            </p>
          )}
        </DetailPanel>
      </div>

      <p
        className={`mt-4 text-xs leading-5 ${
          darkMode ? "text-zinc-400" : "text-slate-500"
        }`}
      >
        This summary is intended to support health monitoring and is not a
        medical diagnosis. Data may be insufficient if required assessment
        values are missing.
      </p>
    </Card>
  );
}