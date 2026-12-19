import { useTheme } from "../context/ThemeContext";
import { Card, SectionTitle } from "./ui";

const COLOR_CONFIG = {
  white: {
    label: "White",
    light: {
      background: "#FFFFFF",
      text: "#334155",
      border: "#CBD5E1",
    },
    dark: {
      background: "#27272A",
      text: "#F4F4F5",
      border: "#A1A1AA",
    },
  },
  lightGreen: {
    label: "Light Green",
    light: {
      background: "#DCFCE7",
      text: "#166534",
      border: "#86EFAC",
    },
    dark: {
      background: "#14532D",
      text: "#BBF7D0",
      border: "#4ADE80",
    },
  },
  darkGreen: {
    label: "Dark Green",
    light: {
      background: "#BBF7D0",
      text: "#14532D",
      border: "#16A34A",
    },
    dark: {
      background: "#166534",
      text: "#DCFCE7",
      border: "#4ADE80",
    },
  },
  yellow: {
    label: "Yellow",
    light: {
      background: "#FEF9C3",
      text: "#854D0E",
      border: "#FACC15",
    },
    dark: {
      background: "#713F12",
      text: "#FEF08A",
      border: "#FACC15",
    },
  },
  orange: {
    label: "Orange",
    light: {
      background: "#FFEDD5",
      text: "#9A3412",
      border: "#F97316",
    },
    dark: {
      background: "#7C2D12",
      text: "#FED7AA",
      border: "#FB923C",
    },
  },
  red: {
    label: "Red",
    light: {
      background: "#FEE2E2",
      text: "#991B1B",
      border: "#DC2626",
    },
    dark: {
      background: "#7F1D1D",
      text: "#FECACA",
      border: "#F87171",
    },
  },
  black: {
    label: "Black",
    light: {
      background: "#27272A",
      text: "#FFFFFF",
      border: "#18181B",
    },
    dark: {
      background: "#09090B",
      text: "#FAFAFA",
      border: "#52525B",
    },
  },
  unknown: {
    label: "Not Assessed",
    light: {
      background: "#F1F5F9",
      text: "#475569",
      border: "#94A3B8",
    },
    dark: {
      background: "#27272A",
      text: "#D4D4D8",
      border: "#71717A",
    },
  },
};

function getColorConfig(color, darkMode) {
  const config = COLOR_CONFIG[color] || COLOR_CONFIG.unknown;
  return {
    ...config,
    ...config[darkMode ? "dark" : "light"],
  };
}

function AssessmentSection({ title, status, darkMode }) {
  const safeStatus = status || {
    color: "unknown",
    label: "Not Assessed",
    description: "Insufficient data for assessment.",
    available: false,
  };

  const config = getColorConfig(safeStatus.color, darkMode);

  return (
    <section
      className="rounded-xl border p-4"
      style={{
        backgroundColor: darkMode ? "#18181B" : "#FFFFFF",
        borderColor: darkMode ? "#3F3F46" : "#E2E8F0",
      }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3
          className={`font-semibold ${
            darkMode ? "text-zinc-100" : "text-slate-800"
          }`}
        >
          {title}
        </h3>

        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold"
          style={{
            backgroundColor: config.background,
            color: config.text,
            border: `1px solid ${config.border}`,
          }}
        >
          <span
            className="inline-block h-3 w-3 rounded-full border"
            style={{
              backgroundColor:
                safeStatus.color === "unknown"
                  ? "transparent"
                  : safeStatus.color === "white"
                    ? "#FFFFFF"
                    : safeStatus.color === "black"
                      ? "#18181B"
                      : config.border,
              borderColor: config.border,
            }}
            aria-hidden="true"
          />
          {config.label}
        </span>
      </div>

      <p
        className={`mb-2 text-lg font-bold ${
          darkMode ? "text-zinc-100" : "text-slate-900"
        }`}
      >
        {safeStatus.label || "Not Assessed"}
      </p>

      <p
        className={`text-sm leading-6 ${
          darkMode ? "text-zinc-300" : "text-slate-600"
        }`}
      >
        {safeStatus.description ||
          "No description is available for this assessment."}
      </p>

      {safeStatus.value !== undefined && safeStatus.value !== null && (
        <p
          className={`mt-2 text-sm ${
            darkMode ? "text-zinc-400" : "text-slate-500"
          }`}
        >
          Recorded value: {safeStatus.value} mg/dL
        </p>
      )}

      {safeStatus.systolic !== undefined &&
        safeStatus.diastolic !== undefined && (
          <p
            className={`mt-2 text-sm ${
              darkMode ? "text-zinc-400" : "text-slate-500"
            }`}
          >
            Systolic Blood Pressure (SBP): {safeStatus.systolic} mmHg ·
            Diastolic Blood Pressure (DBP): {safeStatus.diastolic} mmHg
          </p>
        )}

      {!safeStatus.available && (
        <p
          className={`mt-2 text-xs ${
            darkMode ? "text-zinc-400" : "text-slate-500"
          }`}
        >
          Please record or confirm the required data before assessment.
        </p>
      )}
    </section>
  );
}

export default function TrafficColorCard({ data }) {
  const { darkMode } = useTheme();

  const fbsStatus = data?.fbs;
  const bloodPressureStatus = data?.bloodPressure;

  return (
    <Card
      className={`border-l-4 ${
        darkMode ? "border-zinc-600" : "border-slate-300"
      }`}
    >
      <SectionTitle title="Health Assessment: 7-Color Pingpong Traffic Light System" />

      <p
        className={`mt-2 text-sm leading-6 ${
          darkMode ? "text-zinc-400" : "text-slate-500"
        }`}
      >
        Blood glucose and blood pressure are assessed separately. The colors
        support health monitoring and do not constitute a medical diagnosis.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <AssessmentSection
          title="Fasting Blood Sugar (FBS)"
          status={fbsStatus}
          darkMode={darkMode}
        />

        <AssessmentSection
          title="Blood Pressure"
          status={bloodPressureStatus}
          darkMode={darkMode}
        />
      </div>
    </Card>
  );
}