import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { radii, sectionTitle, surface, text } from "../design/designTokens";

const COLOR_CONFIG = {
  white: {
    labelEn: "White",
    labelTh: "สีขาว",
    light: { background: "#FFFFFF", text: "#334155", border: "#CBD5E1" },
    dark: { background: "#27272A", text: "#F4F4F5", border: "#A1A1AA" }
  },
  lightGreen: {
    labelEn: "Light Green",
    labelTh: "สีเขียวอ่อน",
    light: { background: "#DCFCE7", text: "#166534", border: "#86EFAC" },
    dark: { background: "#14532D", text: "#BBF7D0", border: "#4ADE80" }
  },
  darkGreen: {
    labelEn: "Dark Green",
    labelTh: "สีเขียวเข้ม",
    light: { background: "#BBF7D0", text: "#14532D", border: "#16A34A" },
    dark: { background: "#166534", text: "#DCFCE7", border: "#4ADE80" }
  },
  yellow: {
    labelEn: "Yellow",
    labelTh: "สีเหลือง",
    light: { background: "#FEF9C3", text: "#854D0E", border: "#FACC15" },
    dark: { background: "#713F12", text: "#FEF08A", border: "#FACC15" }
  },
  orange: {
    labelEn: "Orange",
    labelTh: "สีส้ม",
    light: { background: "#FFEDD5", text: "#9A3412", border: "#F97316" },
    dark: { background: "#7C2D12", text: "#FED7AA", border: "#FB923C" }
  },
  red: {
    labelEn: "Red",
    labelTh: "สีแดง",
    light: { background: "#FEE2E2", text: "#991B1B", border: "#DC2626" },
    dark: { background: "#7F1D1D", text: "#FECACA", border: "#F87171" }
  },
  black: {
    labelEn: "Black",
    labelTh: "สีดำ",
    light: { background: "#27272A", text: "#FFFFFF", border: "#18181B" },
    dark: { background: "#09090B", text: "#FAFAFA", border: "#52525B" }
  },
  unknown: {
    labelEn: "Not Assessed",
    labelTh: "ยังไม่ได้ประเมิน",
    light: { background: "#F1F5F9", text: "#475569", border: "#94A3B8" },
    dark: { background: "#27272A", text: "#D4D4D8", border: "#71717A" }
  }
};

// ตารางแปล label ที่คืนจาก pingpongRule.js (ครบทุกกรณีของ FBS, BP และ UNKNOWN_STATUS)
const LABEL_TH_MAP = {
  "Not Assessed": "ยังไม่ได้ประเมิน",
  "Confirmed complications": "มีภาวะแทรกซ้อนที่ยืนยันแล้ว",
  "Patient Level 0 based on confirmed information":
    "กลุ่มป่วยระดับ 0 (ควบคุมได้ตามข้อมูลยืนยัน)",
  "Normal reference range": "อยู่ในเกณฑ์ปกติ (ค่าอ้างอิง)",
  "Risk reference range": "อยู่ในเกณฑ์เสี่ยง (ค่าอ้างอิง)",
  "Reference range: 126–154 mg/dL": "ช่วงค่าอ้างอิง: 126–154 mg/dL",
  "Reference range: 155–182 mg/dL": "ช่วงค่าอ้างอิง: 155–182 mg/dL",
  "FBS of 183 mg/dL or higher": "ค่าน้ำตาลอดอาหาร (FBS) ตั้งแต่ 183 mg/dL ขึ้นไป",
  "Reference range: Numerical Level 1": "ช่วงค่าอ้างอิง: ระดับตัวเลข 1",
  "Reference range: Numerical Level 2": "ช่วงค่าอ้างอิง: ระดับตัวเลข 2",
  "Reference range: Numerical Level 3": "ช่วงค่าอ้างอิง: ระดับตัวเลข 3"
};

// ตารางแปล description ที่คืนจาก pingpongRule.js (ครบทุกกรณีของ FBS, BP และ UNKNOWN_STATUS)
const DESCRIPTION_TH_MAP = {
  "Insufficient data to classify the 7-Color Pingpong Traffic Light assessment.":
    "ข้อมูลไม่เพียงพอสำหรับการจัดกลุ่มตามเกณฑ์ปิงปองจราจรชีวิต 7 สี",
  "This blood glucose value has not been confirmed as FBS, so it cannot be classified using FBS criteria.":
    "ค่าน้ำตาลในเลือดนี้ยังไม่ได้ยืนยันว่าเป็นชนิดอดอาหาร (FBS) จึงไม่สามารถประเมินตามเกณฑ์ FBS ได้",
  "This status is based on confirmed complication records, not inferred from the FBS value.":
    "สถานะนี้อ้างอิงจากประวัติภาวะแทรกซ้อนที่ยืนยันแล้ว ไม่ได้ประเมินจากค่า FBS เพียงอย่างเดียว",
  "Consider this result alongside treatment information and the healthcare provider's criteria.":
    "ควรพิจารณาผลนี้ร่วมกับข้อมูลการรักษาและเกณฑ์ของบุคลากรทางการแพทย์",
  "This value is within the normal reference range; it does not confirm the absence of disease.":
    "ค่านี้อยู่ในเกณฑ์อ้างอิงปกติ ทั้งนี้ไม่ได้เป็นการยืนยันว่าไม่มีโรค",
  "Consider risk factors and appropriate health follow-up.":
    "ควรพิจารณาปัจจัยเสี่ยงและติดตามสุขภาพอย่างเหมาะสม",
  "This range supports patient-level assessment, but a single FBS result does not confirm Patient Level 1.":
    "ช่วงค่านี้ช่วยประกอบการคัดกรองเบื้องต้น แต่ผล FBS เพียงครั้งเดียวไม่ได้ยืนยันกลุ่มป่วยระดับ 1",
  "This range supports patient-level assessment, but a single FBS result does not confirm Patient Level 2.":
    "ช่วงค่านี้ช่วยประกอบการคัดกรองเบื้องต้น แต่ผล FBS เพียงครั้งเดียวไม่ได้ยืนยันกลุ่มป่วยระดับ 2",
  "Assessment by a healthcare professional is recommended. A single result does not confirm Patient Level 3.":
    "แนะนำให้รับการประเมินจากบุคลากรทางการแพทย์ ผลเพียงครั้งเดียวไม่ได้ยืนยันกลุ่มป่วยระดับ 3",
  "Both systolic (SBP) and diastolic (DBP) blood pressure must be positive numeric values for assessment.":
    "ต้องระบุทั้งความดันตัวบน (SBP) และความดันตัวล่าง (DBP) เป็นตัวเลขมากกว่า 0 เพื่อทำการประเมิน",
  "Systolic blood pressure (SBP) must be greater than diastolic blood pressure (DBP). Please verify the data before assessment.":
    "ความดันตัวบน (SBP) ต้องมากกว่าความดันตัวล่าง (DBP) กรุณาตรวจสอบข้อมูลก่อนประเมิน",
  "This value is within the risk reference range. Follow-up and consideration of risk factors are recommended.":
    "ค่านี้อยู่ในเกณฑ์อ้างอิงกลุ่มเสี่ยง แนะนำให้ติดตามอาการและพิจารณาปัจจัยเสี่ยงร่วมด้วย",
  "This blood pressure falls within a range that warrants further assessment; it does not confirm Patient Level 1.":
    "ความดันโลหิตอยู่ในช่วงที่ควรได้รับการประเมินเพิ่มเติม แต่ไม่ได้ยืนยันกลุ่มป่วยระดับ 1",
  "This blood pressure falls within a range that warrants further assessment; it does not confirm Patient Level 2.":
    "ความดันโลหิตอยู่ในช่วงที่ควรได้รับการประเมินเพิ่มเติม แต่ไม่ได้ยืนยันกลุ่มป่วยระดับ 2",
  "This blood pressure is in a very high range and requires prompt medical assessment.":
    "ความดันโลหิตอยู่ในระดับสูงมาก ควรได้รับการประเมินจากแพทย์โดยเร็ว"
};

function getColorConfig(color, darkMode, isEn) {
  const config = COLOR_CONFIG[color] || COLOR_CONFIG.unknown;
  return {
    label: isEn ? config.labelEn : config.labelTh,
    ...config[darkMode ? "dark" : "light"]
  };
}

function translateLabel(rawLabel, isEn) {
  if (!rawLabel) return isEn ? "Not Assessed" : "ยังไม่ได้ประเมิน";
  if (isEn) return rawLabel;
  return LABEL_TH_MAP[rawLabel] || rawLabel;
}

function translateDescription(rawDescription, isEn) {
  if (!rawDescription) {
    return isEn
      ? "No description is available for this assessment."
      : "ไม่มีคำอธิบายเพิ่มเติมสำหรับการประเมินนี้";
  }
  if (isEn) return rawDescription;
  return DESCRIPTION_TH_MAP[rawDescription] || rawDescription;
}

function AssessmentSection({ title, status, darkMode, isEn }) {
  const safeStatus = status || {
    color: "unknown",
    label: "Not Assessed",
    description:
      "Insufficient data to classify the 7-Color Pingpong Traffic Light assessment.",
    available: false
  };

  const config = getColorConfig(safeStatus.color, darkMode, isEn);
  const displayLabel = translateLabel(safeStatus.label, isEn);
  const displayDescription = translateDescription(safeStatus.description, isEn);

  return (
    <section
      className="flex flex-col rounded-2xl border p-4"
      style={{
        backgroundColor: darkMode ? "#1A2722" : "#FFFFFF",
        borderColor: darkMode ? "rgba(168,230,207,0.12)" : "#E2E8F0"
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
            border: `1px solid ${config.border}`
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
              borderColor: config.border
            }}
            aria-hidden="true"
          />
          {config.label}
        </span>
      </div>

      <p
        className={`mb-2 text-base font-bold ${
          darkMode ? "text-zinc-100" : "text-slate-900"
        }`}
      >
        {displayLabel}
      </p>

      <p
        className={`text-sm leading-6 ${
          darkMode ? "text-zinc-300" : "text-slate-600"
        }`}
      >
        {displayDescription}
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
