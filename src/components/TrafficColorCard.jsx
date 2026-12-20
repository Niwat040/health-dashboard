import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { radii, sectionTitle, surface, text } from "../design/designTokens";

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

function AssessmentSection({ title, status, darkMode, isEn }) {
  const safeStatus = status || {
    color: "unknown",
    label: "Not Assessed",
    description: isEn
      ? "Insufficient data for assessment."
      : "ข้อมูลไม่เพียงพอสำหรับการประเมิน",
    available: false,
  };

  const config = getColorConfig(safeStatus.color, darkMode);

  return (
    <section
      className="flex flex-col rounded-2xl border p-4"
      style={{
        backgroundColor: darkMode ? "#172033" : "#FFFFFF",
        borderColor: darkMode ? "rgba(255,255,255,0.08)" : "#E2E8F0",
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3
          className={`min-w-0 truncate text-sm font-semibold ${
            darkMode ? "text-zinc-100" : "text-slate-800"
          }`}
          title={title}
        >
          {title}
        </h3>

        <span
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold"
          style={{
            backgroundColor: config.background,
            color: config.text,
            border: `1px solid ${config.border}`,
          }}
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-full border"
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
          {isEn ? "Recorded value:" : "ค่าที่บันทึก:"} {safeStatus.value} mg/dL
        </p>
      )}

      {safeStatus.systolic !== undefined &&
        safeStatus.diastolic !== undefined && (
          <p
            className={`mt-2 text-sm ${
              darkMode ? "text-zinc-400" : "text-slate-500"
            }`}
          >
            {isEn
              ? `Systolic (SBP): ${safeStatus.systolic} mmHg · Diastolic (DBP): ${safeStatus.diastolic} mmHg`
              : `ความดันตัวบน (SBP): ${safeStatus.systolic} mmHg · ตัวล่าง (DBP): ${safeStatus.diastolic} mmHg`}
          </p>
        )}

      {!safeStatus.available && (
        <p
          className={`mt-2 text-xs ${
            darkMode ? "text-zinc-400" : "text-slate-500"
          }`}
        >
          {isEn
            ? "Please record or confirm the required data before assessment."
            : "กรุณาบันทึกหรือยืนยันข้อมูลที่จำเป็นก่อนการประเมิน"}
        </p>
      )}
    </section>
  );
}

export default function TrafficColorCard({ data, assessedDate }) {
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";

  const fbsStatus = data?.fbs;
  const bloodPressureStatus = data?.bloodPressure;

  const formattedDate = assessedDate
    ? (() => {
        const d = new Date(assessedDate);
        return Number.isNaN(d.getTime())
          ? null
          : d.toLocaleDateString(isEn ? "en-GB" : "th-TH", {
              day: "numeric",
              month: "short",
              year: "numeric"
            });
      })()
    : null;

  return (
    <section
      aria-label={
        isEn
          ? "7-Color Pingpong Traffic Light System"
          : "ผลประเมินสุขภาพ ปิงปองจราจรชีวิต 7 สี"
      }
      className={`border p-5 sm:p-6 ${radii.card} ${surface(darkMode)}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={sectionTitle(darkMode)}>
          {isEn
            ? "Health Assessment: 7-Color Pingpong Traffic Light System"
            : "ผลประเมินสุขภาพ: ปิงปองจราจรชีวิต 7 สี"}
        </h2>
        {formattedDate && (
          <span className={`text-xs font-medium ${text.muted(darkMode)}`}>
            {isEn ? "Assessed:" : "วันที่ประเมิน:"} {formattedDate}
          </span>
        )}
      </div>

      <p className={`mt-1.5 text-xs leading-5 ${text.muted(darkMode)}`}>
        {isEn
          ? "Blood glucose and blood pressure are assessed separately. The colors support health monitoring and do not constitute a medical diagnosis."
          : "ประเมินค่าน้ำตาลในเลือดและความดันโลหิตแยกจากกัน สีที่ใช้เป็นเพียงเกณฑ์ช่วยติดตามสุขภาพ ไม่ใช่การวินิจฉัยโรค"}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <AssessmentSection
          title={isEn ? "Fasting Blood Sugar (FBS)" : "น้ำตาลในเลือด (FBS)"}
          status={fbsStatus}
          darkMode={darkMode}
          isEn={isEn}
        />

        <AssessmentSection
          title={isEn ? "Blood Pressure" : "ความดันโลหิต (BP)"}
          status={bloodPressureStatus}
          darkMode={darkMode}
          isEn={isEn}
        />
      </div>
    </section>
  );
}