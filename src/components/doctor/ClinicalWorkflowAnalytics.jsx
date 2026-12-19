import { ClipboardCheck } from "lucide-react";
import {
  Bar,
  BarChart,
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

// Section 05: สถิติการประเมิน (แนวโน้มรายเดือน) และสรุปสถานะการติดตามผล
export default function ClinicalWorkflowAnalytics({
  assessmentTrend = [],
  followUpStats = { total: 0, completed: 0, pending: 0, cancelled: 0, overdue: 0 },
  totalAssessments = 0,
  loading = false
}) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();

  const followUpCards = [
    {
      key: "total",
      label: t("doctorDashboard.workflow.totalFollowUps"),
      value: followUpStats.total,
      tone: text.primary(darkMode)
    },
    {
      key: "completed",
      label: t("doctorDashboard.workflow.completed"),
      value: followUpStats.completed,
      tone: darkMode ? "text-emerald-400" : "text-emerald-600"
    },
    {
      key: "pending",
      label: t("doctorDashboard.workflow.pending"),
      value: followUpStats.pending,
      tone: darkMode ? "text-amber-400" : "text-amber-600"
    },
    {
      key: "overdue",
      label: t("doctorDashboard.workflow.overdue"),
      value: followUpStats.overdue,
      tone: darkMode ? "text-red-400" : "text-red-600"
    }
  ];

  return (
    <PanelCard
      title={t("doctorDashboard.workflow.title")}
      subtitle={t("doctorDashboard.workflow.subtitle")}
      icon={<ClipboardCheck size={18} />}
    >
      {loading ? (
        <StatePanel
          variant="loading"
          message={t("doctorDashboard.loadingAssessments")}
        />
      ) : (
        <div className="space-y-5">
          {/* Follow-up Status Summary */}
          <div>
            <p className={`mb-2 text-xs font-semibold ${text.muted(darkMode)}`}>
              {t("doctorDashboard.workflow.followUpStatsTitle")}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {followUpCards.map((item) => (
                <div
                  key={item.key}
                  className={`rounded-xl border p-3 ${border(darkMode)} ${surfaceMuted(
                    darkMode
                  )}`}
                >
                  <p className={`text-xs ${text.muted(darkMode)}`}>{item.label}</p>
                  <p className={`mt-1 text-xl font-bold ${item.tone}`}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Assessment Trend */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className={`text-xs font-semibold ${text.muted(darkMode)}`}>
                {t("doctorDashboard.workflow.assessmentTrendTitle")}
              </p>
              <span className={`text-xs font-semibold ${text.primary(darkMode)}`}>
                {t("doctorDashboard.myAssessments")}: {totalAssessments}
              </span>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%" debounce={200}>
                <BarChart
                  data={assessmentTrend}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={darkMode ? "#27272a" : "#e2e8f0"}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: darkMode ? "#a1a1aa" : "#64748b" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: darkMode ? "#a1a1aa" : "#64748b" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? "#18181b" : "#ffffff",
                      borderColor: darkMode ? "#3f3f46" : "#e2e8f0",
                      borderRadius: "0.75rem",
                      fontSize: "12px"
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name={t("doctorDashboard.myAssessments")}
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <p className={`mt-2 text-xs ${text.subtle(darkMode)}`}>
              {t("doctorDashboard.workflow.assessmentNote")}
            </p>
          </div>
        </div>
      )}
    </PanelCard>
  );
}
