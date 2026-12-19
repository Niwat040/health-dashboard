import { useMemo } from "react";
import { Brain } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { border, surfaceMuted, text } from "../../design/designTokens";
import PanelCard from "./PanelCard";
import StatePanel from "./StatePanel";

function formatShortDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

// Section 04: แนวโน้มสุขภาพจิต แยกกราฟ PHQ-9 (0-27) และ ST-5 (0-15) ออกจากกันชัดเจน
export default function MentalHealthAnalytics({
  records = [],
  loading = false,
  selectedPatientId = ""
}) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();

  const chartData = useMemo(() => {
    return [...records]
      .sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0))
      .map((r) => ({
        label: formatShortDate(r.date),
        phq9: typeof r.phq9 === "number" ? r.phq9 : null,
        st5: typeof r.st5 === "number" ? r.st5 : null
      }));
  }, [records]);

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
      title={t("doctorDashboard.mentalAnalytics.title")}
      subtitle={t("doctorDashboard.mentalAnalytics.subtitle")}
      icon={<Brain size={18} />}
    >
      {!selectedPatientId ? (
        <StatePanel
          variant="empty"
          title={t("doctorDashboard.physicalAnalytics.noPatientSelected")}
          message=""
        />
      ) : loading ? (
        <StatePanel
          variant="loading"
          message={t("doctorDashboard.loadingPatientsLong")}
        />
      ) : chartData.length === 0 ? (
        <StatePanel
          variant="empty"
          title={t("doctorDashboard.mentalAnalytics.empty")}
          message=""
        />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* PHQ-9 */}
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                {t("doctorDashboard.mentalAnalytics.phq9Title")}
              </p>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%" debounce={200}>
                  <AreaChart
                    data={chartData}
                    margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="fillPhq9" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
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
                      domain={[0, 27]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: axisColor }}
                    />
                    <Tooltip cursor={false} contentStyle={tooltipStyle} />
                    <Area
                      type="natural"
                      dataKey="phq9"
                      name="PHQ-9"
                      stroke="#3b82f6"
                      fill="url(#fillPhq9)"
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* ST-5 */}
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                {t("doctorDashboard.mentalAnalytics.st5Title")}
              </p>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%" debounce={200}>
                  <AreaChart
                    data={chartData}
                    margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="fillSt5" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0.05} />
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
                      domain={[0, 15]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: axisColor }}
                    />
                    <Tooltip cursor={false} contentStyle={tooltipStyle} />
                    <Area
                      type="natural"
                      dataKey="st5"
                      name="ST-5"
                      stroke="#ec4899"
                      fill="url(#fillSt5)"
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <p className={`text-xs ${text.subtle(darkMode)}`}>
            {t("doctorDashboard.mentalAnalytics.disclaimer")}
          </p>
        </div>
      )}
    </PanelCard>
  );
}
