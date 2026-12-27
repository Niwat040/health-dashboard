import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Brain, AlertCircle, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import StatePanel from "../doctor/StatePanel";
import { useLanguage } from "../../context/LanguageContext";
import { useMentalHealth } from "../../context/MentalHealthContext";
import { calculateMentalLevel } from "../../utils/mentalHealthRule";
import { getMoodLabel } from "../../utils/moodLabel";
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

function formatShortDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function formatDateByLang(dateValue, isEn) {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString(isEn ? "en-GB" : "th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit"
  });
}

export default function MentalHealthSection() {
  const { darkMode } = useTheme();
  const { t, language } = useLanguage();
  const isEn = language === "en";
  const { mentalRecords, loading, error } = useMentalHealth();

  const sortedAsc = useMemo(() => {
    return [...mentalRecords].sort(
      (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
    );
  }, [mentalRecords]);

  const latest = sortedAsc.length > 0 ? sortedAsc[sortedAsc.length - 1] : null;
  const recentDesc = useMemo(() => [...sortedAsc].reverse().slice(0, 5), [sortedAsc]);

  const chartData = useMemo(() => {
    return sortedAsc.map((r) => ({
      label: formatShortDate(r.date),
      phq9: typeof r.phq9 === "number" ? r.phq9 : Number.isFinite(Number(r.phq9)) ? Number(r.phq9) : null,
      st5: typeof r.st5 === "number" ? r.st5 : Number.isFinite(Number(r.st5)) ? Number(r.st5) : null
    }));
  }, [sortedAsc]);

  const mentalStatus = latest ? calculateMentalLevel(latest) : null;

  const gridColor = darkMode ? "rgba(168,230,207,0.08)" : "#e2e8f0";
  const axisColor = darkMode ? "#8FA39A" : "#64748b";
  const tooltipStyle = {
    backgroundColor: darkMode ? "#121C18" : "#ffffff",
    borderColor: darkMode ? "rgba(168,230,207,0.18)" : "#e2e8f0",
    borderRadius: "0.875rem",
    fontSize: "12px",
    color: darkMode ? "#F1F5F2" : "#0f172a"
  };
  const phq9Color = darkMode ? "#A8E6CF" : "#3b82f6";
  const st5Color = darkMode ? "#E2B8F5" : "#ec4899";

  return (
    <section
      aria-label="สุขภาพจิต (Mental Health)"
      className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={iconTile(darkMode, "h-10 w-10")} aria-hidden="true">
            <Brain size={20} />
          </div>
          <div>
            <h2 className={sectionTitle(darkMode)}>
              {isEn ? "Mental Health" : "สุขภาพจิต (Mental Health)"}
            </h2>
            <p className={`text-xs ${text.muted(darkMode)}`}>
              {isEn
                ? "PHQ-9 (0–27) and ST-5 (0–15) are tracked separately · For self-monitoring only, not a diagnosis."
                : "แยกกราฟและคะแนน PHQ-9 (0–27) และ ST-5 (0–15) ออกจากกัน · เพื่อการติดตามตนเอง ไม่ใช่การวินิจฉัยโรค"}
            </p>
          </div>
        </div>

        <Link
          to="/mental-health"
          className={`inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400 ${focusRing(
            darkMode
          )}`}
        >
          <span>{isEn ? "Assess / View all" : "ประเมิน / ดูทั้งหมด"}</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-5">
          <StatePanel
            variant="loading"
            message={isEn ? "Loading mental health data..." : "กำลังโหลดข้อมูลสุขภาพจิต..."}
          />
        </div>
      ) : error ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-red-500">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : !latest ? (
        <div
          className={`mt-5 rounded-2xl border p-6 text-center ${border(darkMode)} ${surfaceMuted(
            darkMode
          )}`}
        >
          <p className={`text-sm font-medium ${text.primary(darkMode)}`}>
            {isEn ? "No mental health assessments yet" : "ยังไม่มีประวัติการประเมินสุขภาพจิต"}
          </p>
          <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
            {isEn
              ? "Start a PHQ-9 and ST-5 assessment to track your mental well-being."
              : "เริ่มต้นทำแบบประเมิน PHQ-9 และ ST-5 เพื่อติดตามแนวโน้มสุขภาพจิตของคุณ"}
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {/* Latest PHQ-9 & ST-5 separated cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                {isEn ? "Latest PHQ-9 (0–27)" : "PHQ-9 ล่าสุด (0–27)"}
              </p>
              <p className={`mt-1.5 text-2xl font-bold ${text.primary(darkMode)}`}>
                {latest.phq9}
                <span className={`ml-1 text-xs font-normal ${text.muted(darkMode)}`}>
                  / 27
                </span>
              </p>
              <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                {isEn ? "Assessed:" : "วันที่ประเมิน:"} {formatDateByLang(latest.date, isEn)}
              </p>
            </div>

            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                {isEn ? "Latest ST-5 (0–15)" : "ST-5 ล่าสุด (0–15)"}
              </p>
              <p className={`mt-1.5 text-2xl font-bold ${text.primary(darkMode)}`}>
                {latest.st5}
                <span className={`ml-1 text-xs font-normal ${text.muted(darkMode)}`}>
                  / 15
                </span>
              </p>
              <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                {isEn ? "Assessed:" : "วันที่ประเมิน:"} {formatDateByLang(latest.date, isEn)}
              </p>
            </div>

            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                {isEn ? "Overall Level & Mood" : "ภาพรวมตามเกณฑ์ระบบ & อารมณ์"}
              </p>
              <p className={`mt-1.5 text-base font-bold ${text.primary(darkMode)}`}>
                {mentalStatus?.levelKey ? t(mentalStatus.levelKey) : "—"}
              </p>
              <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                {isEn ? "Mood:" : "อารมณ์:"} {getMoodLabel(latest.mood, t)}
              </p>
            </div>
          </div>

          {mentalStatus?.descriptionKey && (
            <p className={`text-xs leading-relaxed ${text.muted(darkMode)}`}>
              {t(mentalStatus.descriptionKey)}
            </p>
          )}

          {/* Side-by-side AreaCharts (Doctor standard: PHQ-9 blue + ST-5 pink) */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* PHQ-9 */}
            <div
              className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                darkMode
              )}`}
            >
              <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                {isEn ? "PHQ-9 Score Trend (0–27)" : "แนวโน้มคะแนน PHQ-9 (0–27)"}
              </p>
              <div className="h-48 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" debounce={200}>
                  <AreaChart
                    data={chartData}
                    margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="userFillPhq9" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={phq9Color} stopOpacity={0.55} />
                        <stop offset="95%" stopColor={phq9Color} stopOpacity={0.05} />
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
                      stroke={phq9Color}
                      fill="url(#userFillPhq9)"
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
                {isEn ? "ST-5 Score Trend (0–15)" : "แนวโน้มคะแนน ST-5 (0–15)"}
              </p>
              <div className="h-48 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" debounce={200}>
                  <AreaChart
                    data={chartData}
                    margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="userFillSt5" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={st5Color} stopOpacity={0.55} />
                        <stop offset="95%" stopColor={st5Color} stopOpacity={0.05} />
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
                      stroke={st5Color}
                      fill="url(#userFillSt5)"
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent History */}
          <div>
            <p
              className={`mb-2 text-xs font-semibold uppercase tracking-wider ${text.muted(
                darkMode
              )}`}
            >
              {isEn
                ? `Recent Assessments (${recentDesc.length})`
                : `ประวัติการประเมินล่าสุด (${recentDesc.length} รายการ)`}
            </p>
            <div className="space-y-2">
              {recentDesc.map((rec) => (
                <div
                  key={rec._id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${border(
                    darkMode
                  )} ${surfaceMuted(darkMode)}`}
                >
                  <span className={`font-medium ${text.primary(darkMode)}`}>
                    {formatDateByLang(rec.date, isEn)}
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className={text.muted(darkMode)}>
                      PHQ-9: <strong className={text.primary(darkMode)}>{rec.phq9}</strong>
                    </span>
                    <span className={text.muted(darkMode)}>
                      ST-5: <strong className={text.primary(darkMode)}>{rec.st5}</strong>
                    </span>
                    <span className={text.muted(darkMode)}>
                      {isEn ? "Mood:" : "อารมณ์:"}{" "}
                      <strong className={text.primary(darkMode)}>
                        {getMoodLabel(rec.mood, t)}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
