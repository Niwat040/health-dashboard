import { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { Cell, Label, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { border, focusRing, surfaceMuted, text } from "../../design/designTokens";
import { calculateTrafficColor } from "../../utils/pingpongRule";
import PanelCard from "./PanelCard";
import StatePanel from "./StatePanel";

const COLOR_ORDER = [
  "white",
  "lightGreen",
  "darkGreen",
  "yellow",
  "orange",
  "red",
  "black",
  "unknown"
];

const COLOR_HEX = {
  white: "#e2e8f0",
  lightGreen: "#4ade80",
  darkGreen: "#15803d",
  yellow: "#facc15",
  orange: "#fb923c",
  red: "#ef4444",
  black: "#1e293b",
  unknown: "#94a3b8"
};

// Section 02: ปิงปองจราจรชีวิต 7 สี (ใช้ calculateTrafficColor จาก pingpongRule.js โดยตรง)
export default function PatientHealthStatusChart({
  patients = [],
  latestHealthByPatient = [],
  loading = false
}) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const [dimension, setDimension] = useState("bloodPressure");

  const { chartData, unassessedCount } = useMemo(() => {
    const latestMap = new Map(
      latestHealthByPatient.map((row) => [String(row.patientId), row])
    );

    const counts = Object.fromEntries(COLOR_ORDER.map((c) => [c, 0]));

    for (const patient of patients) {
      const record = latestMap.get(String(patient.patientId));
      if (!record) {
        counts.unknown += 1;
        continue;
      }

      const result = calculateTrafficColor(record);
      const band = result?.[dimension]?.color || "unknown";
      counts[band in counts ? band : "unknown"] += 1;
    }

    const total = patients.length || 1;
    const data = COLOR_ORDER.filter((key) => counts[key] > 0).map((key) => ({
      key,
      name: t(`doctorDashboard.healthStatus.colors.${key}`),
      value: counts[key],
      percent: Math.round((counts[key] / total) * 100),
      fill: COLOR_HEX[key]
    }));

    return {
      chartData: data,
      unassessedCount: counts.unknown
    };
  }, [patients, latestHealthByPatient, dimension, t]);

  const toggleBtn = (active) =>
    `rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${focusRing(
      darkMode
    )} ${
      active
        ? "bg-blue-600 text-white"
        : darkMode
          ? "text-slate-300 hover:bg-zinc-800"
          : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <PanelCard
      title={t("doctorDashboard.healthStatus.title")}
      subtitle={t("doctorDashboard.healthStatus.subtitle")}
      icon={<Activity size={18} />}
      action={
        <div
          className={`inline-flex rounded-xl border p-0.5 ${border(darkMode)}`}
          role="group"
        >
          <button
            type="button"
            onClick={() => setDimension("bloodPressure")}
            className={toggleBtn(dimension === "bloodPressure")}
          >
            {t("doctorDashboard.healthStatus.dimensionBp")}
          </button>
          <button
            type="button"
            onClick={() => setDimension("fbs")}
            className={toggleBtn(dimension === "fbs")}
          >
            {t("doctorDashboard.healthStatus.dimensionFbs")}
          </button>
        </div>
      }
    >
      {loading ? (
        <StatePanel
          variant="loading"
          message={t("doctorDashboard.loadingPatientsLong")}
        />
      ) : patients.length === 0 ? (
        <StatePanel
          variant="empty"
          title={t("doctorDashboard.healthStatus.empty")}
          message={t("doctorDashboard.noPatientsMessage")}
        />
      ) : (
        <div className="space-y-4">
          <div className="grid items-center gap-4 md:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%" debounce={200}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={88}
                    strokeWidth={5}
                    isAnimationActive={false}
                  >
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={entry.fill}
                        stroke={darkMode ? "#18181b" : "#ffffff"}
                        strokeWidth={5}
                      />
                    ))}
                    <Label
                      content={({ viewBox }) => {
                        if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                          return (
                            <text
                              x={viewBox.cx}
                              y={viewBox.cy}
                              textAnchor="middle"
                              dominantBaseline="middle"
                            >
                              <tspan
                                x={viewBox.cx}
                                y={viewBox.cy - 4}
                                fill={darkMode ? "#ffffff" : "#0f172a"}
                                fontSize="28"
                                fontWeight="700"
                              >
                                {patients.length.toLocaleString()}
                              </tspan>
                              <tspan
                                x={viewBox.cx}
                                y={viewBox.cy + 18}
                                fill={darkMode ? "#94a3b8" : "#64748b"}
                                fontSize="12"
                              >
                                {t("doctorDashboard.healthStatus.patientsUnit")}
                              </tspan>
                            </text>
                          );
                        }
                        return null;
                      }}
                    />
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [
                      `${value} ${t("doctorDashboard.healthStatus.patientsUnit")}`,
                      name
                    ]}
                    contentStyle={{
                      backgroundColor: darkMode ? "#18181b" : "#ffffff",
                      borderColor: darkMode ? "#3f3f46" : "#e2e8f0",
                      borderRadius: "0.75rem",
                      fontSize: "12px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              {chartData.map((item) => (
                <div
                  key={item.key}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${border(
                    darkMode
                  )} ${surfaceMuted(darkMode)}`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className={`truncate font-medium ${text.primary(darkMode)}`}>
                      {item.name}
                    </span>
                  </div>
                  <span className={`shrink-0 font-semibold ${text.primary(darkMode)}`}>
                    {item.value} ({item.percent}%)
                  </span>
                </div>
              ))}

              {unassessedCount > 0 && (
                <p className={`pt-1 text-xs ${text.muted(darkMode)}`}>
                  {t("doctorDashboard.healthStatus.unassessed")}: {unassessedCount}{" "}
                  {t("doctorDashboard.healthStatus.patientsUnit")}
                </p>
              )}
            </div>
          </div>

          <p className={`text-xs leading-relaxed ${text.subtle(darkMode)}`}>
            {t("doctorDashboard.healthStatus.disclaimer")}
          </p>
        </div>
      )}
    </PanelCard>
  );
}
