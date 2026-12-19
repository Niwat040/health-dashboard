import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  History,
  Info,
  RefreshCw,
  UserRound,
  Users
} from "lucide-react";

import {
  ActivityList,
  ClinicalWorkflowAnalytics,
  FollowUpCalendar,
  KpiCard,
  MentalHealthAnalytics,
  PanelCard,
  PatientCard,
  PatientHealthStatusChart,
  PhysicalHealthAnalytics,
  StatePanel
} from "../../components/doctor";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  border,
  container,
  focusRing,
  ghostButton,
  layout,
  radii,
  surfaceMuted,
  text
} from "../../design/designTokens";
import useDoctorOverview from "../../hooks/useDoctorOverview";
import useSelectedPatientTrends from "../../hooks/useSelectedPatientTrends";
import {
  DEMO_ASSESSMENT_TREND,
  DEMO_COUNTS,
  DEMO_FOLLOWUP_STATS,
  DEMO_HEALTH_RECORDS,
  DEMO_LATEST_HEALTH,
  DEMO_MENTAL_RECORDS,
  DEMO_PATIENTS
} from "../../utils/doctorDemoData";
import { formatThaiDate } from "../../utils/formatDate";

// D5: All-in-One Clinical Analytics Doctor Dashboard (7 Sections)
// ใช้เฉพาะข้อมูลจริงจาก Backend API และสิทธิ์แพทย์ที่ได้รับมอบหมาย
export default function DoctorDashboard() {
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const {
    patients,
    assessments,
    followUps,
    activities,
    counts,
    followUpStats,
    assessmentTrend,
    latestHealthByPatient,
    failed,
    loading,
    error,
    forbidden,
    refresh
  } = useDoctorOverview();

  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [calendarReloadToken, setCalendarReloadToken] = useState(0);
  const [demoMode, setDemoMode] = useState(false);

  const displayPatients = demoMode ? DEMO_PATIENTS : patients;
  const displayCounts = demoMode ? DEMO_COUNTS : counts;
  const displayFollowUpStats = demoMode ? DEMO_FOLLOWUP_STATS : followUpStats;
  const displayAssessmentTrend = demoMode ? DEMO_ASSESSMENT_TREND : assessmentTrend;
  const displayLatestHealth = demoMode ? DEMO_LATEST_HEALTH : latestHealthByPatient;

  const activePatientId = demoMode
    ? DEMO_PATIENTS[0].patientId
    : selectedPatientId || patients[0]?.patientId || "";
  const {
    healthRecords,
    mentalRecords,
    loading: trendsLoading,
    error: trendsError
  } = useSelectedPatientTrends(demoMode ? "" : activePatientId);

  const displayHealthRecords = demoMode ? DEMO_HEALTH_RECORDS : healthRecords;
  const displayMentalRecords = demoMode ? DEMO_MENTAL_RECORDS : mentalRecords;

  const handleRefresh = () => {
    refresh();
    setCalendarReloadToken((prev) => prev + 1);
  };

  const doctorName = user?.name || user?.email || t("nav.roles.doctor");

  const pendingFollowUps = [...followUps]
    .filter((item) => item.status === "pending")
    .sort(
      (left, right) =>
        new Date(left.dueDate || 0) - new Date(right.dueDate || 0)
    );

  const recentAssessments = [...assessments]
    .sort(
      (left, right) =>
        new Date(right.visitDate || right.createdAt || 0) -
        new Date(left.visitDate || left.createdAt || 0)
    )
    .slice(0, 5);

  const recentActivities = activities.slice(0, 5);

  const failedTotal =
    failed.assessments + failed.followUps + failed.recommendations;

  const hasPartialData = failedTotal > 0;

  const kpiState = (failureCount) => {
    if (loading) return "loading";
    if (failureCount > 0) return "error";
    return "ready";
  };

  const statusTone = {
    pending: (isDark) =>
      isDark
        ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
        : "border-amber-200 bg-amber-50 text-amber-700",
    completed: (isDark) =>
      isDark
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-700",
    cancelled: (isDark) =>
      isDark
        ? "border-zinc-600 bg-zinc-800 text-slate-300"
        : "border-slate-200 bg-slate-100 text-slate-600"
  };

  const statusLabel = {
    pending: t("doctorDashboard.status.pending"),
    completed: t("doctorDashboard.status.completed"),
    cancelled: t("doctorDashboard.status.cancelled")
  };

  return (
    <div className={`${layout.page} ${container}`}>
      {/* Welcome header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p
            className={`text-xs font-semibold uppercase tracking-wider ${accent.text(
              darkMode
            )}`}
          >
            {t("doctorDashboard.eyebrow")}
          </p>

          <h1
            className={`mt-1 text-2xl font-bold leading-tight sm:text-3xl ${text.primary(
              darkMode
            )}`}
          >
            {t("doctorDashboard.welcomePrefix")} {doctorName}
          </h1>

          <p className={`mt-1 text-sm ${text.muted(darkMode)}`}>
            {t("doctorDashboard.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDemoMode((prev) => !prev)}
            className={`${ghostButton(darkMode)} ${focusRing(darkMode)} ${
              demoMode ? "border-blue-500 text-blue-600" : ""
            }`}
          >
            {demoMode ? "Exit Demo Preview" : "Demo Preview"}
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            {t("doctorDashboard.refresh")}
          </button>

          <Link
            to="/doctor/patients"
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium ${accent.solid} ${focusRing(
              darkMode
            )}`}
          >
            {t("doctorDashboard.viewAllPatients")}
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {error ? (
        <StatePanel
          variant={forbidden ? "forbidden" : "error"}
          title={
            forbidden
              ? t("doctorDashboard.forbiddenTitle")
              : t("doctorDashboard.loadErrorTitle")
          }
          message={
            forbidden
              ? error || t("doctorDashboard.forbiddenMessage")
              : error
          }
          action={
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
            >
              <RefreshCw size={15} />
              {t("doctorDashboard.retry")}
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* SECTION 01 — KPI OVERVIEW */}
          <section aria-label={t("doctorDashboard.kpiAriaLabel")}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                icon={<Users size={20} />}
                label={t("doctorDashboard.myPatients")}
                value={loading && !demoMode ? null : displayCounts.patients}
                state={loading && !demoMode ? "loading" : "ready"}
                hint={t("doctorDashboard.myPatientsHint")}
              />

              <KpiCard
                icon={<ClipboardList size={20} />}
                label={t("doctorDashboard.myAssessments")}
                value={loading && !demoMode ? null : displayCounts.assessments}
                state={demoMode ? "ready" : kpiState(failed.assessments)}
                hint={t("doctorDashboard.myAssessmentsHint")}
              />

              <KpiCard
                icon={<CalendarClock size={20} />}
                label={t("doctorDashboard.pendingFollowUps")}
                value={loading && !demoMode ? null : displayCounts.pendingFollowUps}
                state={demoMode ? "ready" : kpiState(failed.followUps)}
                hint={t("doctorDashboard.pendingFollowUpsHint")}
              />

              <KpiCard
                icon={<CheckCircle2 size={20} />}
                label={t("doctorDashboard.completedFollowUps")}
                value={loading && !demoMode ? null : displayCounts.completedFollowUps}
                state={demoMode ? "ready" : kpiState(failed.followUps)}
                hint={t("doctorDashboard.completedFollowUpsHint")}
              />
            </div>
          </section>

          {hasPartialData && (
            <div
              className={`flex items-start gap-3 border p-4 ${radii.card} ${surfaceMuted(
                darkMode
              )} ${border(darkMode)}`}
            >
              <Info
                size={18}
                aria-hidden="true"
                className={`mt-0.5 shrink-0 ${accent.text(darkMode)}`}
              />

              <div className="min-w-0 text-sm">
                <p className={`font-semibold ${text.primary(darkMode)}`}>
                  {t("doctorDashboard.partialDataTitle")}
                </p>

                <p className={`mt-1 leading-relaxed ${text.muted(darkMode)}`}>
                  {t("doctorDashboard.partialDataMessage")}
                </p>
              </div>
            </div>
          )}

          {/* SECTION 02 (PATIENT HEALTH STATUS) & SECTION 05 (CLINICAL WORKFLOW) */}
          <div className="grid gap-4 xl:grid-cols-2">
            <PatientHealthStatusChart
              patients={displayPatients}
              latestHealthByPatient={displayLatestHealth}
              loading={loading && !demoMode}
            />

            <ClinicalWorkflowAnalytics
              assessmentTrend={displayAssessmentTrend}
              followUpStats={displayFollowUpStats}
              totalAssessments={displayCounts.assessments}
              loading={loading && !demoMode}
            />
          </div>

          {/* SECTION 03 — PHYSICAL HEALTH ANALYTICS */}
          <PhysicalHealthAnalytics
            patients={displayPatients}
            selectedPatientId={activePatientId}
            onSelectPatient={setSelectedPatientId}
            records={displayHealthRecords}
            loading={trendsLoading && !demoMode}
            error={demoMode ? "" : trendsError}
          />

          {/* SECTION 04 — MENTAL HEALTH ANALYTICS */}
          <MentalHealthAnalytics
            records={displayMentalRecords}
            loading={trendsLoading && !demoMode}
            selectedPatientId={activePatientId}
          />

          {/* SECTION 06 — FOLLOW-UP CALENDAR */}
          <FollowUpCalendar reloadToken={calendarReloadToken} />

          {/* SECTION 07 — RECENT ACTIVITIES & PATIENT OVERVIEW */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <PanelCard
                title={t("doctorDashboard.patientOverview")}
                subtitle={
                  loading
                    ? t("doctorDashboard.loadingPatients")
                    : `${t("doctorDashboard.showingPrefix")} ${Math.min(
                        patients.length,
                        5
                      )} ${t("doctorDashboard.showingOf")} ${
                        patients.length
                      } ${t("doctorDashboard.showingUnit")}`
                }
                icon={<Users size={18} />}
                action={
                  patients.length > 0 ? (
                    <Link
                      to="/doctor/patients"
                      className={`inline-flex items-center gap-1 text-sm font-medium ${accent.text(
                        darkMode
                      )} hover:underline`}
                    >
                      {t("doctorDashboard.viewAll")}
                      <ArrowRight size={15} />
                    </Link>
                  ) : null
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
                    title={t("doctorDashboard.noPatientsTitle")}
                    message={t("doctorDashboard.noPatientsMessage")}
                  />
                ) : (
                  <ul className="grid gap-3 xl:grid-cols-2">
                    {patients.slice(0, 5).map((patient) => (
                      <li key={patient.patientId}>
                        <PatientCard patient={patient} />
                      </li>
                    ))}
                  </ul>
                )}
              </PanelCard>

              <PanelCard
                title={t("doctorDashboard.recentAssessments")}
                subtitle={t("doctorDashboard.recentAssessmentsSubtitle")}
                icon={<ClipboardList size={18} />}
              >
                {loading ? (
                  <StatePanel
                    variant="loading"
                    message={t("doctorDashboard.loadingAssessments")}
                  />
                ) : failed.assessments > 0 && assessments.length === 0 ? (
                  <StatePanel
                    variant="error"
                    title={t("doctorDashboard.loadAssessmentsErrorTitle")}
                    message={t("doctorDashboard.loadErrorZeroHint")}
                  />
                ) : recentAssessments.length === 0 ? (
                  <StatePanel
                    variant="empty"
                    title={t("doctorDashboard.noAssessmentsTitle")}
                    message={t("doctorDashboard.noAssessmentsMessage")}
                  />
                ) : (
                  <ActivityList
                    ariaLabel={t("doctorDashboard.recentAssessments")}
                    items={recentAssessments.map((item) => ({
                      id: item._id,
                      title: item.patientName,
                      description:
                        item.chiefComplaint ||
                        item.diagnosis ||
                        t("doctorDashboard.noSymptom"),
                      meta: `${t("doctorDashboard.recordedAt")} ${formatThaiDate(
                        item.visitDate || item.createdAt
                      )}`,
                      to: `/doctor/patients/${item.patientId}`
                    }))}
                  />
                )}
              </PanelCard>
            </div>

            <div className="space-y-4">
              <PanelCard
                title={t("doctorDashboard.pendingFollowUps")}
                subtitle={t("doctorDashboard.pendingFollowUpsSubtitle")}
                icon={<CalendarClock size={18} />}
              >
                {loading ? (
                  <StatePanel
                    variant="loading"
                    message={t("doctorDashboard.loadingFollowUps")}
                  />
                ) : failed.followUps > 0 && followUps.length === 0 ? (
                  <StatePanel
                    variant="error"
                    title={t("doctorDashboard.loadFollowUpsErrorTitle")}
                    message={t("doctorDashboard.loadErrorZeroHint")}
                  />
                ) : pendingFollowUps.length === 0 ? (
                  <StatePanel
                    variant="empty"
                    title={t("doctorDashboard.noFollowUpsTitle")}
                    message={t("doctorDashboard.noFollowUpsMessage")}
                  />
                ) : (
                  <ActivityList
                    ariaLabel={t("doctorDashboard.pendingFollowUps")}
                    items={pendingFollowUps.slice(0, 5).map((item) => ({
                      id: item._id,
                      title: item.patientName,
                      description: item.note || t("doctorDashboard.noNote"),
                      meta: `${t("doctorDashboard.dueDate")} ${formatThaiDate(
                        item.dueDate
                      )}`,
                      badge: {
                        label: statusLabel[item.status] || item.status,
                        tone: statusTone[item.status] || statusTone.pending
                      },
                      to: `/doctor/patients/${item.patientId}`
                    }))}
                  />
                )}
              </PanelCard>

              <PanelCard
                title={t("doctorDashboard.recentActivity")}
                subtitle={t("doctorDashboard.recentActivitySubtitle")}
                icon={<History size={18} />}
              >
                {loading ? (
                  <StatePanel
                    variant="loading"
                    message={t("doctorDashboard.loadingActivity")}
                  />
                ) : recentActivities.length === 0 ? (
                  <StatePanel
                    variant="empty"
                    title={t("doctorDashboard.noActivityTitle")}
                    message={t("doctorDashboard.noActivityMessage")}
                  />
                ) : (
                  <ActivityList
                    ariaLabel={t("doctorDashboard.recentActivity")}
                    items={recentActivities.map((item) => ({
                      id: item._id,
                      title: item.patientName,
                      description: item.note || t("doctorDashboard.noNote"),
                      meta: formatThaiDate(item.updatedAt || item.createdAt),
                      badge: {
                        label: statusLabel[item.status] || item.status,
                        tone: statusTone[item.status] || statusTone.pending
                      },
                      to: `/doctor/patients/${item.patientId}`
                    }))}
                  />
                )}
              </PanelCard>

              <PanelCard
                title={t("doctorDashboard.shortcuts")}
                subtitle={t("doctorDashboard.shortcutsSubtitle")}
                icon={<UserRound size={18} />}
              >
                <div className="flex flex-col gap-2">
                  <Link
                    to="/doctor/patients"
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${border(
                      darkMode
                    )} ${text.primary(darkMode)} ${
                      darkMode ? "hover:bg-zinc-800" : "hover:bg-slate-100"
                    } ${focusRing(darkMode)}`}
                  >
                    {t("doctorDashboard.openPatientList")}
                    <ArrowRight size={15} />
                  </Link>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${border(
                      darkMode
                    )} ${text.primary(darkMode)} ${
                      darkMode ? "hover:bg-zinc-800" : "hover:bg-slate-100"
                    } ${focusRing(darkMode)}`}
                  >
                    {t("doctorDashboard.refreshDashboard")}
                    <RefreshCw
                      size={15}
                      className={loading ? "animate-spin" : ""}
                    />
                  </button>

                  <Link
                    to="/doctor/profile"
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${border(
                      darkMode
                    )} ${text.primary(darkMode)} ${
                      darkMode ? "hover:bg-zinc-800" : "hover:bg-slate-100"
                    } ${focusRing(darkMode)}`}
                  >
                    {t("doctorDashboard.viewDoctorProfile")}
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </PanelCard>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
