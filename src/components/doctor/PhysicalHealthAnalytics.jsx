import { useMemo, useState } from "react";
import { HeartPulse } from "lucide-react";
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

import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { border, field, focusRing, surfaceMuted, text } from "../../design/designTokens";
import PanelCard from "./PanelCard";
import StatePanel from "./StatePanel";

function formatShortDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

// Section 03: แนวโน้มสุขภาพกายรายผู้ป่วย (แยกหน่วย/สเกล และแยกชนิดน้ำตาล FBS/RBS/PPBS/HbA1c)
export default function PhysicalHealthAnalytics({
  patients = [],
  selectedPatientId = "",
  onSelectPatient,
  records = [],
  loading = false,
  error = ""
}) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const [rangeDays, setRangeDays] = useState("all");
  const [sugarType, setSugarType] = useState("FBS");
  const [nowTs] = useState(() => Date.now());

  const filteredRecords = useMemo(() => {
    const sorted = [...records].sort(
      (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
    );

    if (rangeDays === "all") return sorted;

    const days = Number(rangeDays);
    const cutoff = nowTs - days * 24 * 60 * 60 * 1000;
    return sorted.filter((rec) => {
      const time = new Date(rec.date).getTime();
      return Number.isFinite(time) && time >= cutoff;
    });
  }, [records, rangeDays, nowTs]);

  const availableSugarTypes = useMemo(() => {
    const set = new Set();
    for (const r of filteredRecords) {
      if (r.bloodSugar !== null && r.bloodSugar !== undefined) {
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
      filteredRecords.map((r) => ({
        label: formatShortDate(r.date),
        weight: typeof r.weight === "number" ? r.weight : null,
        bmi: typeof r.bmi === "number" ? r.bmi : null
      })),
    [filteredRecords]
  );

  const bpData = useMemo(
    () =>
      filteredRecords
        .filter((r) => typeof r.systolicBP === "number" || typeof r.diastolicBP === "number")
        .map((r) => ({
          label: formatShortDate(r.date),
          systolicBP: typeof r.systolicBP === "number" ? r.systolicBP : null,
          diastolicBP: typeof r.diastolicBP === "number" ? r.diastolicBP : null
        })),
    [filteredRecords]
  );

  const sugarData = useMemo(
    () =>
      filteredRecords
        .filter((r) => {
          const typeKey = r.bloodSugarType || "unspecified";
          return (
            typeKey === activeSugarType &&
            r.bloodSugar !== null &&
            r.bloodSugar !== undefined
          );
        })
        .map((r) => ({
          label: formatShortDate(r.date),
          bloodSugar: Number(r.bloodSugar)
        })),
    [filteredRecords, activeSugarType]
  );

  const sugarUnit = activeSugarType === "HbA1c" ? "%" : "mg/dL";
  const gridColor = darkMode ? "#27272a" : "#e2e8f0";
  const axisColor = darkMode ? "#a1a1aa" : "#64748b";
  const tooltipStyle = {
    backgroundColor: darkMode ? "#18181b" : "#ffffff",
    borderColor: darkMode ? "#3f3f46" : "#e2e8f0",
    borderRadius: "0.75rem",
    fontSize: "12px"
  };

  return (
    <PanelCard
      title={t("doctorDashboard.physicalAnalytics.title")}
      subtitle={t("doctorDashboard.physicalAnalytics.subtitle")}
      icon={<HeartPulse size={18} />}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {patients.length > 0 && (
            <select
              aria-label={t("doctorDashboard.physicalAnalytics.selectPatient")}
              value={selectedPatientId}
              onChange={(e) => onSelectPatient?.(e.target.value)}
              className={`${field(darkMode)} h-8 w-auto min-w-[160px] py-1 text-xs`}
            >
              {patients.map((p) => (
                <option key={p.patientId} value={p.patientId}>
                  {p.name}
                </option>
              ))}
            </select>
          )}

          <div
            className={`inline-flex rounded-xl border p-0.5 ${border(darkMode)}`}
            role="group"
          >
            {[
              { id: "30", label: t("doctorDashboard.physicalAnalytics.range30") },
              { id: "90", label: t("doctorDashboard.physicalAnalytics.range90") },
              { id: "180", label: t("doctorDashboard.physicalAnalytics.range180") },
              { id: "all", label: t("doctorDashboard.physicalAnalytics.rangeAll") }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRangeDays(opt.id)}
                className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${focusRing(
                  darkMode
                )} ${
                  rangeDays === opt.id
                    ? "bg-blue-600 text-white"
                    : darkMode
                      ? "text-slate-300 hover:bg-zinc-800"
                      : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {!selectedPatientId ? (
        <StatePanel
          variant="empty"
          title={t("doctorDashboard.physicalAnalytics.noPatientSelected")}
          message={t("doctorDashboard.noPatientsMessage")}
        />
      ) : loading ? (
        <StatePanel
          variant="loading"
          message={t("doctorDashboard.loadingPatientsLong")}
        />
      ) : error ? (
        <StatePanel variant="error" title={error} message="" />
      ) : filteredRecords.length === 0 ? (
        <StatePanel
          variant="empty"
          title={t("doctorDashboard.physicalAnalytics.empty")}
          message=""
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Weight & BMI */}
          <div
            className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
              darkMode
            )}`}
          >
            <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
              {t("doctorDashboard.physicalAnalytics.weightBmi")}
            </p>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%" debounce={200}>
                <ComposedChart
                  data={weightBmiData}
                  margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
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
                    fill="#3b82f6"
                    fillOpacity={0.75}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="natural"
                    dataKey="bmi"
                    name="BMI (kg/m²)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Blood Pressure */}
          <div
            className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
              darkMode
            )}`}
          >
            <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
              {t("doctorDashboard.physicalAnalytics.bloodPressure")}
            </p>
            {bpData.length === 0 ? (
              <StatePanel
                variant="empty"
                title={t("doctorDashboard.physicalAnalytics.empty")}
                message=""
              />
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%" debounce={200}>
                  <AreaChart
                    data={bpData}
                    margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="fillSbp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.04} />
                      </linearGradient>
                      <linearGradient id="fillDbp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.04} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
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
                      stroke="#ef4444"
                      fill="url(#fillSbp)"
                      strokeWidth={2}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                    <Area
                      type="natural"
                      dataKey="diastolicBP"
                      name="DBP (mmHg)"
                      stroke="#f59e0b"
                      fill="url(#fillDbp)"
                      strokeWidth={2}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Blood Sugar (Separated by bloodSugarType) */}
          <div
            className={`rounded-2xl border p-4 lg:col-span-2 ${border(
              darkMode
            )} ${surfaceMuted(darkMode)}`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs font-semibold ${text.primary(darkMode)}`}>
                {t("doctorDashboard.physicalAnalytics.bloodSugar")} ({sugarUnit})
              </p>

              {availableSugarTypes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {availableSugarTypes.map((typeKey) => (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => setSugarType(typeKey)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${focusRing(
                        darkMode
                      )} ${
                        activeSugarType === typeKey
                          ? "bg-blue-600 text-white"
                          : darkMode
                            ? "bg-zinc-800 text-slate-300 hover:bg-zinc-700"
                            : "bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {typeKey === "unspecified"
                        ? t("doctorDashboard.physicalAnalytics.sugarTypeUnspecified")
                        : typeKey}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {sugarData.length === 0 ? (
              <StatePanel
                variant="empty"
                title={t("doctorDashboard.physicalAnalytics.empty")}
                message=""
              />
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%" debounce={200}>
                  <AreaChart
                    data={sugarData}
                    margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="fillSugar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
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
                      stroke="#8b5cf6"
                      fill="url(#fillSugar)"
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
    </PanelCard>
  );
}
