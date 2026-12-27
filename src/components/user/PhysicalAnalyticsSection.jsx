import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { HeartPulse, AlertCircle } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import StatePanel from "../doctor/StatePanel";
import {
  border,
  focusRing,
  iconTile,
  radii,
  sectionTitle,
  surface,
  surfaceMuted,
  text
} from "../../design/designTokens";

const RANGES = [
  { id: "7", labelTh: "7 วัน", labelEn: "7d", days: 7 },
  { id: "30", labelTh: "30 วัน", labelEn: "30d", days: 30 },
  { id: "90", labelTh: "90 วัน", labelEn: "90d", days: 90 },
  { id: "all", labelTh: "ทั้งหมด", labelEn: "All", days: null }
];

function isValidNumber(v) {
  return v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
}

function formatShortDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export default function PhysicalAnalyticsSection({
  sortedRecords,
  loading,
  error
}) {
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";
  const [range, setRange] = useState("all");
  const [sugarType, setSugarType] = useState("FBS");

  const filteredRecords = useMemo(() => {
    const selectedRange = RANGES.find((r) => r.id === range);
    if (!selectedRange || !selectedRange.days) return sortedRecords;

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - selectedRange.days);
    cutoff.setHours(0, 0, 0, 0);

    return sortedRecords.filter((rec) => {
      const d = new Date(rec.date);
      return !Number.isNaN(d.getTime()) && d >= cutoff;
    });
  }, [sortedRecords, range]);

  const availableSugarTypes = useMemo(() => {
    const set = new Set();
    for (const r of filteredRecords) {
      if (isValidNumber(r.bloodSugar)) {
        set.add(r.bloodSugarType || "unspecified");
      }
    }
    return Array.from(set);
  }, [filteredRecords]);

  const activeSugarType = availableSugarTypes.includes(sugarType)
    ? sugarType
    : availableSugarTypes[0] || "FBS";

  const weightBmiData = useMemo(
    () =>
      filteredRecords
        .filter((r) => isValidNumber(r.weight) || isValidNumber(r.bmi))
        .map((r) => ({
          label: formatShortDate(r.date),
          weight: isValidNumber(r.weight) ? Number(r.weight) : null,
          bmi: isValidNumber(r.bmi) ? Number(r.bmi) : null
        })),
    [filteredRecords]
  );

  const bpData = useMemo(
    () =>
      filteredRecords
        .filter((r) => isValidNumber(r.systolicBP) || isValidNumber(r.diastolicBP))
        .map((r) => ({
          label: formatShortDate(r.date),
          systolicBP: isValidNumber(r.systolicBP) ? Number(r.systolicBP) : null,
          diastolicBP: isValidNumber(r.diastolicBP) ? Number(r.diastolicBP) : null
        })),
    [filteredRecords]
  );

  const sugarData = useMemo(
    () =>
      filteredRecords
        .filter((r) => {
          const typeKey = r.bloodSugarType || "unspecified";
          return typeKey === activeSugarType && isValidNumber(r.bloodSugar);
        })
        .map((r) => ({
          label: formatShortDate(r.date),
          bloodSugar: Number(r.bloodSugar)
        })),
    [filteredRecords, activeSugarType]
  );

  const hrData = useMemo(
    () =>
      filteredRecords
        .filter((r) => isValidNumber(r.heartRate))
        .map((r) => ({
          label: formatShortDate(r.date),
          heartRate: Number(r.heartRate)
        })),
    [filteredRecords]
  );

  const sugarUnit = activeSugarType === "HbA1c" ? "%" : "mg/dL";
  const gridColor = darkMode ? "rgba(168,230,207,0.08)" : "#e2e8f0";
  const axisColor = darkMode ? "#8FA39A" : "#64748b";
  const tooltipStyle = {
    backgroundColor: darkMode ? "#121C18" : "#ffffff",
    borderColor: darkMode ? "rgba(168,230,207,0.18)" : "#e2e8f0",
    borderRadius: "0.875rem",
    fontSize: "12px",
    color: darkMode ? "#F1F5F2" : "#0f172a"
  };

  // Dark Wellness accent palette (Light mode คงสีเดิม)
  const weightBarColor = darkMode ? "#E2B8F5" : "#3b82f6";
  const bmiLineColor = darkMode ? "#A8E6CF" : "#10b981";
  const sbpColor = darkMode ? "#F3E59A" : "#ef4444";
  const dbpColor = darkMode ? "#A8E6CF" : "#f59e0b";
  const sugarColor = darkMode ? "#E2B8F5" : "#8b5cf6";
  const hrColor = darkMode ? "#6EE7B7" : "#10b981";

  return (
    <section
      aria-label="กราฟวิเคราะห์สุขภาพกาย"
      className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={iconTile(darkMode, "h-10 w-10")} aria-hidden="true">
            <HeartPulse size={20} />
          </div>
          <div>
            <h2 className={sectionTitle(darkMode)}>
              {isEn
                ? "Physical Health Analytics"
                : "แนวโน้มสุขภาพกาย (Physical Health Analytics)"}
            </h2>
            <p className={`text-xs ${text.muted(darkMode)}`}>
              {isEn
                ? "Separate scales and blood sugar types (FBS / RBS / PPBS / HbA1c) from your real records."
                : "แยกหน่วยและแยกชนิดน้ำตาลในเลือด (FBS / RBS / PPBS / HbA1c) จากข้อมูลจริงของคุณ"}
            </p>
          </div>
        </div>

        {/* Range filter (Doctor style segmented control) */}
        <div
          className={`inline-flex self-start sm:self-center rounded-xl border p-0.5 ${border(
            darkMode
          )}`}
          role="group"
          aria-label={isEn ? "Select time range" : "เลือกช่วงเวลา"}
        >
          {RANGES.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${focusRing(
                darkMode
              )} ${
                range === opt.id
                  ? darkMode
                    ? "bg-[#F3E59A] text-[#0A110E] font-semibold"
                    : "bg-blue-600 text-white"
                  : darkMode
                    ? "text-[#8FA39A] hover:bg-[#1A2722] hover:text-[#F1F5F2]"
                    : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {isEn ? opt.labelEn : opt.labelTh}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <StatePanel
            variant="loading"
            message={isEn ? "Loading chart data..." : "กำลังโหลดข้อมูลกราฟ..."}
          />
        ) : error ? (
          <div className="flex h-52 flex-col items-center justify-center gap-2 text-center">
            <AlertCircle size={22} className="text-red-500" aria-hidden="true" />
            <p className="text-sm font-medium text-red-500">{error}</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div
            className={`rounded-2xl border p-8 text-center ${border(
              darkMode
            )} ${surfaceMuted(darkMode)}`}
          >
            <p className={`text-sm font-medium ${text.primary(darkMode)}`}>
              {isEn
                ? "No physical health data in the selected range"
                : "ยังไม่มีข้อมูลสุขภาพกายในช่วงเวลาที่เลือก"}
            </p>
            <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
              {isEn
                ? "Try switching the range to 'All' or add more health records."
                : "ลองเปลี่ยนช่วงเวลาเป็น “ทั้งหมด” หรือบันทึกข้อมูลสุขภาพเพิ่มเติม"}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {/* 1. Weight & BMI (ComposedChart: Bar + Line) */}
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                {isEn ? "Weight & BMI" : "น้ำหนักและดัชนีมวลกาย (Weight & BMI)"}
              </p>
              {weightBmiData.length === 0 ? (
                <p className={`py-16 text-center text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "No weight or BMI data" : "ยังไม่มีข้อมูลน้ำหนักหรือ BMI"}
                </p>
              ) : (
                <div className="h-52 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" debounce={200}>
                    <ComposedChart
                      data={weightBmiData}
                      margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke={gridColor}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <YAxis
                        yAxisId="left"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <Tooltip cursor={false} contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar
                        yAxisId="left"
                        dataKey="weight"
                        name="Weight (kg)"
                        fill={weightBarColor}
                        fillOpacity={0.85}
                        radius={[8, 8, 0, 0]}
                        maxBarSize={28}
                        isAnimationActive={false}
                      />
                      <Line
                        yAxisId="right"
                        type="natural"
                        dataKey="bmi"
                        name="BMI (kg/m²)"
                        stroke={bmiLineColor}
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* 2. Blood Pressure (AreaChart: SBP + DBP) */}
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                {isEn ? "Blood Pressure (SBP / DBP · mmHg)" : "ความดันโลหิต (SBP / DBP · mmHg)"}
              </p>
              {bpData.length === 0 ? (
                <p className={`py-16 text-center text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "No blood pressure data (SBP/DBP)" : "ยังไม่มีข้อมูลความดันโลหิต (SBP/DBP)"}
                </p>
              ) : (
                <div className="h-52 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" debounce={200}>
                    <AreaChart
                      data={bpData}
                      margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="userFillSbp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={sbpColor} stopOpacity={0.45} />
                          <stop offset="95%" stopColor={sbpColor} stopOpacity={0.04} />
                        </linearGradient>
                        <linearGradient id="userFillDbp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={dbpColor} stopOpacity={0.45} />
                          <stop offset="95%" stopColor={dbpColor} stopOpacity={0.04} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke={gridColor}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <Tooltip cursor={false} contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Area
                        type="natural"
                        dataKey="systolicBP"
                        name="SBP (mmHg)"
                        stroke={sbpColor}
                        fill="url(#userFillSbp)"
                        strokeWidth={2}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                      <Area
                        type="natural"
                        dataKey="diastolicBP"
                        name="DBP (mmHg)"
                        stroke={dbpColor}
                        fill="url(#userFillDbp)"
                        strokeWidth={2}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* 3. Blood Sugar (Separated by bloodSugarType) */}
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className={`text-xs font-semibold ${text.primary(darkMode)}`}>
                  {isEn ? `Blood Sugar (${sugarUnit})` : `น้ำตาลในเลือด (${sugarUnit})`}
                </p>

                {availableSugarTypes.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {availableSugarTypes.map((typeKey) => (
                      <button
                        key={typeKey}
                        type="button"
                        onClick={() => setSugarType(typeKey)}
                        className={`rounded-lg px-2 py-0.5 text-xs font-medium transition-colors ${focusRing(
                          darkMode
                        )} ${
                          activeSugarType === typeKey
                            ? darkMode
                              ? "bg-[#F3E59A] text-[#0A110E] font-semibold"
                              : "bg-blue-600 text-white"
                            : darkMode
                              ? "bg-[#121C18] text-[#8FA39A] hover:text-[#F1F5F2]"
                              : "bg-white text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {typeKey === "unspecified"
                          ? isEn
                            ? "Unspecified"
                            : "ไม่ระบุชนิด"
                          : typeKey}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {sugarData.length === 0 ? (
                <p className={`py-16 text-center text-xs ${text.muted(darkMode)}`}>
                  {isEn
                    ? `No blood sugar data for ${activeSugarType}`
                    : `ยังไม่มีข้อมูลน้ำตาลในเลือดชนิด ${activeSugarType}`}
                </p>
              ) : (
                <div className="h-52 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" debounce={200}>
                    <AreaChart
                      data={sugarData}
                      margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="userFillSugar" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={sugarColor} stopOpacity={0.55} />
                          <stop offset="95%" stopColor={sugarColor} stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke={gridColor}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <Tooltip
                        cursor={false}
                        formatter={(val) => [`${val} ${sugarUnit}`, activeSugarType]}
                        contentStyle={tooltipStyle}
                      />
                      <Area
                        type="natural"
                        dataKey="bloodSugar"
                        name={`${activeSugarType} (${sugarUnit})`}
                        stroke={sugarColor}
                        fill="url(#userFillSugar)"
                        strokeWidth={2}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* 4. Heart Rate (AreaChart) */}
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                {isEn ? "Heart Rate (bpm)" : "อัตราการเต้นหัวใจ (Heart Rate · bpm)"}
              </p>
              {hrData.length === 0 ? (
                <p className={`py-16 text-center text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "No heart rate data" : "ยังไม่มีข้อมูลอัตราการเต้นหัวใจ"}
                </p>
              ) : (
                <div className="h-52 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" debounce={200}>
                    <AreaChart
                      data={hrData}
                      margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="userFillHr" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={hrColor} stopOpacity={0.5} />
                          <stop offset="95%" stopColor={hrColor} stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke={gridColor}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <Tooltip
                        cursor={false}
                        formatter={(val) => [`${val} bpm`, "Heart Rate"]}
                        contentStyle={tooltipStyle}
                      />
                      <Area
                        type="natural"
                        dataKey="heartRate"
                        name="Heart Rate (bpm)"
                        stroke={hrColor}
                        fill="url(#userFillHr)"
                        strokeWidth={2}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
