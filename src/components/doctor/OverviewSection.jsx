import { useEffect, useState } from "react";
import {
  CalendarClock,
  ClipboardList,
  Lightbulb,
  RefreshCw
} from "lucide-react";

import HealthVitalsSection from "./HealthVitalsSection";
import StatePanel from "./StatePanel";
import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  focusRing,
  ghostButton,
  radii,
  surface,
  text
} from "../../design/designTokens";
import {
  getPatientAssessments,
  getPatientFollowUps,
  getPatientRecommendations
} from "../../services/doctorService";
import { formatThaiDate } from "../../utils/formatDate";

// แท็บ Overview ของเวิร์กสเปซผู้ป่วย
// แสดงบันทึกที่แพทย์คนนี้สร้าง และข้อมูลสุขภาพ/สุขภาพจิตของผู้ป่วย (D1, อ่านเท่านั้น)
export default function OverviewSection({ patientId }) {
  const { darkMode } = useTheme();

  const [data, setData] = useState(null);
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      const [assessmentResult, recommendationResult, followUpResult] =
        await Promise.allSettled([
          getPatientAssessments(patientId, { limit: 100 }),
          getPatientRecommendations(patientId, { limit: 100 }),
          getPatientFollowUps(patientId, { limit: 100 })
        ]);

      if (cancelled) return;

      const failedParts = [];

      if (assessmentResult.status !== "fulfilled") {
        failedParts.push("assessment");
      }
      if (recommendationResult.status !== "fulfilled") {
        failedParts.push("recommendation");
      }
      if (followUpResult.status !== "fulfilled") {
        failedParts.push("follow-up");
      }

      setData({
        assessments:
          assessmentResult.status === "fulfilled"
            ? assessmentResult.value.assessments || []
            : [],
        recommendations:
          recommendationResult.status === "fulfilled"
            ? recommendationResult.value.recommendations || []
            : [],
        followUps:
          followUpResult.status === "fulfilled"
            ? followUpResult.value.followUps || []
            : []
      });
      setFailed(failedParts);
      setLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [patientId, reloadKey]);

  if (loading) {
    return <StatePanel variant="loading" message="กำลังโหลดภาพรวมผู้ป่วย..." />;
  }

  const latestAssessment = [...(data?.assessments || [])].sort(
    (left, right) =>
      new Date(right.visitDate || right.createdAt || 0) -
      new Date(left.visitDate || left.createdAt || 0)
  )[0];

  const activeRecommendations = (data?.recommendations || []).filter(
    (item) => item.status === "active"
  ).length;

  const pendingFollowUps = (data?.followUps || []).filter(
    (item) => item.status === "pending"
  ).length;

  const stats = [
    {
      key: "assessments",
      label: "การประเมินที่บันทึก",
      value: failed.includes("assessment") ? null : data?.assessments.length,
      icon: ClipboardList
    },
    {
      key: "recommendations",
      label: "คำแนะนำที่ยังใช้งาน",
      value: failed.includes("recommendation") ? null : activeRecommendations,
      icon: Lightbulb
    },
    {
      key: "follow-ups",
      label: "การติดตามที่ยังไม่เสร็จ",
      value: failed.includes("follow-up") ? null : pendingFollowUps,
      icon: CalendarClock
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.key}
            className={`border p-4 ${radii.card} ${surface(darkMode)}`}
          >
            <div className="flex items-center gap-2">
              <stat.icon
                size={16}
                aria-hidden="true"
                className={accent.text(darkMode)}
              />
              <p className={`text-xs ${text.muted(darkMode)}`}>{stat.label}</p>
            </div>

            <p className={`mt-2 text-2xl font-bold ${text.primary(darkMode)}`}>
              {stat.value === null ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      {failed.length > 0 && (
        <StatePanel
          variant="error"
          title="ข้อมูลบางส่วนโหลดไม่สำเร็จ"
          message="ตัวเลขที่แสดงขีด (–) คือส่วนที่โหลดไม่สำเร็จ ไม่ได้ถูกนับเป็น 0"
          action={
            <button
              type="button"
              onClick={() => setReloadKey((previous) => previous + 1)}
              className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
            >
              <RefreshCw size={15} />
              ลองอีกครั้ง
            </button>
          }
        />
      )}

      <div className="space-y-4">
        <section
          aria-labelledby="overview-latest"
          className={`border p-4 sm:p-5 ${radii.card} ${surface(darkMode)}`}
        >
          <h3
            id="overview-latest"
            className={`text-sm font-bold ${text.primary(darkMode)}`}
          >
            บันทึกการประเมินล่าสุด
          </h3>

          {latestAssessment ? (
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex flex-wrap gap-x-2">
                <dt className={text.muted(darkMode)}>วันที่:</dt>
                <dd className={text.primary(darkMode)}>
                  {formatThaiDate(
                    latestAssessment.visitDate || latestAssessment.createdAt
                  )}
                </dd>
              </div>

              <div>
                <dt className={text.muted(darkMode)}>อาการสำคัญ:</dt>
                <dd className={text.primary(darkMode)}>
                  {latestAssessment.chiefComplaint || "-"}
                </dd>
              </div>

              <div>
                <dt className={text.muted(darkMode)}>การวินิจฉัย:</dt>
                <dd className={text.primary(darkMode)}>
                  {latestAssessment.diagnosis || "-"}
                </dd>
              </div>
            </dl>
          ) : failed.includes("assessment") ? (
            <p className={`mt-3 text-sm ${text.muted(darkMode)}`}>
              โหลดบันทึกการประเมินไม่สำเร็จ
            </p>
          ) : (
            <p className={`mt-3 text-sm ${text.muted(darkMode)}`}>
              ยังไม่มีบันทึกการประเมินสำหรับผู้ป่วยรายนี้
            </p>
          )}
        </section>

      </div>

      <HealthVitalsSection patientId={patientId} />
    </div>
  );
}
