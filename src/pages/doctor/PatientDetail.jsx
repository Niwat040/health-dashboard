import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Activity,
  CalendarClock,
  ClipboardList,
  Heart,
  Lightbulb,
  Stethoscope,
  UserRound
} from "lucide-react";

import {
  AssessmentSection,
  DoctorPageHeader,
  FollowUpSection,
  OverviewSection,
  RecommendationSection,
  StatePanel
} from "../../components/doctor";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import {
  accent,
  border,
  focusRing,
  layout,
  surfaceMuted,
  tab as tabStyles,
  text
} from "../../design/designTokens";
import { getMyPatients } from "../../services/doctorService";
import { formatThaiDate } from "../../utils/formatDate";

const TABS = [
  { value: "overview", label: "ภาพรวม", icon: Activity },
  { value: "assessments", label: "การประเมิน", icon: ClipboardList },
  { value: "recommendations", label: "คำแนะนำ", icon: Lightbulb },
  { value: "follow-ups", label: "การติดตามผล", icon: CalendarClock }
];

export default function PatientDetail() {
  const { patientId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { darkMode } = useTheme();
  const { token } = useAuth();

  const validTabValues = TABS.map((item) => item.value);
  const initialTab = validTabValues.includes(searchParams.get("tab"))
    ? searchParams.get("tab")
    : "overview";

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(initialTab);
  const [reloadKey, setReloadKey] = useState(0);
  const [liveHeartRate, setLiveHeartRate] = useState(null);

  // รับค่าชีพจรเรียลไทม์ของผู้ป่วยรายนี้จาก Backend Socket.IO (เฉพาะแพทย์ที่ได้รับมอบหมาย)
  useEffect(() => {
    if (!token || !patientId) return;

    const socket = io("http://localhost:5000", {
      auth: { token },
      transports: ["websocket"]
    });

    socket.on("heart-rate:live", (reading) => {
      if (
        reading &&
        String(reading.patientId) === String(patientId) &&
        Number.isFinite(Number(reading.bpm))
      ) {
        setLiveHeartRate(reading);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [token, patientId]);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  useEffect(() => {
    let cancelled = false;

    getMyPatients()
      .then((data) => {
        if (cancelled) return;

        setPatients(Array.isArray(data.patients) ? data.patients : []);
        setError("");
      })
      .catch((requestError) => {
        if (cancelled) return;

        setPatients([]);
        setError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดข้อมูลผู้ป่วยได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const patient = patients.find(
    (item) => String(item.patientId) === String(patientId)
  );

  const headerProps = {
    backTo: "/doctor/patients",
    backLabel: "กลับไปรายชื่อผู้ป่วย"
  };

  if (loading) {
    return (
      <div className={layout.page}>
        <DoctorPageHeader
          {...headerProps}
          eyebrow="พื้นที่แพทย์"
          title="กำลังโหลดข้อมูลผู้ป่วย"
        />

        <StatePanel variant="loading" message="กำลังโหลดข้อมูลผู้ป่วย..." />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className={layout.page}>
        <DoctorPageHeader
          {...headerProps}
          eyebrow="พื้นที่แพทย์"
          title="ไม่พบผู้ป่วยรายนี้"
        />

        <StatePanel
          variant={error ? "error" : "forbidden"}
          title={
            error
              ? "โหลดข้อมูลผู้ป่วยไม่สำเร็จ"
              : "ไม่พบผู้ป่วยในรายการที่คุณได้รับมอบหมาย"
          }
          message={
            error ||
            "หากผู้ป่วยถูกโอนย้ายหรือสิ้นสุดการมอบหมายแล้ว คุณจะไม่สามารถเข้าถึงข้อมูลได้อีก"
          }
          action={
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadKey((previous) => previous + 1);
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                darkMode
                  ? "border-zinc-700 text-slate-300 hover:bg-zinc-800"
                  : "border-slate-300 text-slate-700 hover:bg-slate-100"
              } ${focusRing(darkMode)}`}
            >
              ลองอีกครั้ง
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className={layout.page}>
      <DoctorPageHeader
        {...headerProps}
        eyebrow="เวิร์กสเปซผู้ป่วย"
        title={patient.name}
        subtitle="ดูข้อมูลสุขภาพ บันทึกการประเมิน คำแนะนำ และการติดตามผลของผู้ป่วยรายนี้"
        icon={<UserRound size={22} />}
        meta={
          <>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${border(
                darkMode
              )} ${surfaceMuted(darkMode)} ${text.muted(darkMode)}`}
            >
              <CalendarClock size={13} />
              มอบหมายเมื่อ {formatThaiDate(patient.assignedAt)}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${accent.softBg(
                darkMode
              )}`}
            >
              <Stethoscope size={13} />
              เข้าถึงในฐานะแพทย์ผู้ดูแล
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${border(
                darkMode
              )} ${text.muted(darkMode)}`}
            >
              <Activity size={13} />
              ข้อมูลสุขภาพผู้ป่วย — อ่านเท่านั้น
            </span>

            {liveHeartRate && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500 ring-1 ring-emerald-500/30">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-500" />
                <Heart size={12} className="fill-red-500 text-red-500" />
                LIVE · {liveHeartRate.bpm} BPM
              </span>
            )}
          </>
        }
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="ส่วนข้อมูลผู้ป่วย">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`tab-${item.value}`}
            aria-selected={tab === item.value}
            aria-controls={`panel-${item.value}`}
            onClick={() => handleTabChange(item.value)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${focusRing(
              darkMode
            )} ${
              tab === item.value ? tabStyles.active : tabStyles.inactive(darkMode)
            }`}
          >
            <item.icon size={15} />
            {item.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
      >
        {tab === "overview" && (
          <OverviewSection key={`overview-${patientId}`} patientId={patientId} />
        )}

        {tab === "assessments" && (
          <AssessmentSection
            key={`assessment-${patientId}`}
            patientId={patientId}
          />
        )}

        {tab === "recommendations" && (
          <RecommendationSection
            key={`recommendation-${patientId}`}
            patientId={patientId}
          />
        )}

        {tab === "follow-ups" && (
          <FollowUpSection
            key={`follow-up-${patientId}`}
            patientId={patientId}
          />
        )}
      </div>
    </div>
  );
}
