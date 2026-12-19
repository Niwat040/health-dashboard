import { useEffect, useState } from "react";
import {
  Activity,
  Brain,
  Droplet,
  HeartPulse,
  RefreshCw,
  Scale,
  ShieldCheck
} from "lucide-react";

import StatePanel from "./StatePanel";
import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  border,
  focusRing,
  ghostButton,
  radii,
  surface,
  surfaceMuted,
  text
} from "../../design/designTokens";
import {
  getPatientHealthRecords,
  getPatientMentalHealth
} from "../../services/doctorService";
import { formatThaiDate } from "../../utils/formatDate";

const MOOD_LABELS = {
  happy: "อารมณ์ดี",
  neutral: "เฉย ๆ",
  sad: "เศร้า",
  anxious: "กังวล",
  stressed: "เครียด"
};

// แปลงค่าว่าง/ศูนย์ให้เป็นขีด เพื่อไม่แสดง 0 ปลอม
const show = (value, suffix = "") =>
  value === undefined || value === null || value === ""
    ? "-"
    : `${value}${suffix}`;

const formatBloodPressure = (record) => {
  if (!record) return "-";

  if (
    record.systolicBP !== undefined &&
    record.systolicBP !== null &&
    record.diastolicBP !== undefined &&
    record.diastolicBP !== null
  ) {
    return `${record.systolicBP}/${record.diastolicBP} mmHg`;
  }

  return show(record.bloodPressure, " mmHg");
};

// แท็บภาพรวม: ข้อมูลสุขภาพและสุขภาพจิตของผู้ป่วย (อ่านเท่านั้น)
// ใช้ API ฝั่งแพทย์ที่ตรวจ assignment active ทุกครั้ง — ไม่มีการบันทึกแทนผู้ป่วย
export default function HealthVitalsSection({ patientId }) {
  const { darkMode } = useTheme();

  const [health, setHealth] = useState([]);
  const [mental, setMental] = useState([]);
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      const [healthResult, mentalResult] = await Promise.allSettled([
        getPatientHealthRecords(patientId, { limit: 100 }),
        getPatientMentalHealth(patientId, { limit: 100 })
      ]);

      if (cancelled) return;

      const failedParts = [];

      if (healthResult.status !== "fulfilled") failedParts.push("health");
      if (mentalResult.status !== "fulfilled") failedParts.push("mental");

      setHealth(
        healthResult.status === "fulfilled"
          ? healthResult.value.records || []
          : []
      );
      setMental(
        mentalResult.status === "fulfilled"
          ? mentalResult.value.records || []
          : []
      );
      setFailed(failedParts);
      setLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [patientId, reloadKey]);

  if (loading) {
    return <StatePanel variant="loading" message="กำลังโหลดข้อมูลสุขภาพผู้ป่วย..." />;
  }

  const latestHealth = health.length > 0 ? health[health.length - 1] : null;
  const latestMental = mental.length > 0 ? mental[0] : null;

  const vitals = [
    {
      key: "weight",
      label: "น้ำหนัก",
      value: show(latestHealth?.weight, " กก."),
      icon: Scale
    },
    {
      key: "bmi",
      label: "BMI",
      value: show(latestHealth?.bmi),
      icon: Activity
    },
    {
      key: "bp",
      label: "ความดันโลหิต",
      value: formatBloodPressure(latestHealth),
      icon: HeartPulse
    },
    {
      key: "sugar",
      label: "น้ำตาลในเลือด",
      value: show(latestHealth?.bloodSugar, " มก./ดล."),
      icon: Droplet
    },
    {
      key: "heart",
      label: "ชีพจร",
      value: show(latestHealth?.heartRate, " ครั้ง/นาที"),
      icon: HeartPulse
    }
  ];

  return (
    <div className="space-y-4">
      {failed.length > 0 && (
        <StatePanel
          variant="error"
          title="ข้อมูลสุขภาพบางส่วนโหลดไม่สำเร็จ"
          message="ช่องที่แสดงขีด (–) คือส่วนที่โหลดไม่สำเร็จ ไม่ได้ถูกนับเป็น 0"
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

      <section
        aria-labelledby="vitals-title"
        className={`border p-4 sm:p-5 ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            id="vitals-title"
            className={`text-sm font-bold ${text.primary(darkMode)}`}
          >
            ข้อมูลสุขภาพล่าสุด
          </h3>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${accent.softBg(
              darkMode
            )}`}
          >
            <ShieldCheck size={13} />
            อ่านเท่านั้น · เฉพาะผู้ป่วยที่ได้รับมอบหมาย
          </span>
        </div>

        {latestHealth ? (
          <>
            <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
              บันทึกเมื่อ {formatThaiDate(latestHealth.date)}
            </p>

            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {vitals.map((item) => (
                <div
                  key={item.key}
                  className={`flex items-start gap-2 rounded-xl p-3 ${surfaceMuted(
                    darkMode
                  )}`}
                >
                  <item.icon
                    size={16}
                    aria-hidden="true"
                    className={`mt-0.5 shrink-0 ${accent.text(darkMode)}`}
                  />

                  <div>
                    <dt className={`text-xs ${text.muted(darkMode)}`}>
                      {item.label}
                    </dt>
                    <dd
                      className={`text-sm font-semibold ${text.primary(
                        darkMode
                      )}`}
                    >
                      {item.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <p className={`mt-4 text-xs font-medium ${text.muted(darkMode)}`}>
              ประวัติน้ำหนักและความดันโลหิต (5 รายการล่าสุด)
            </p>

            <ul className={`mt-1 divide-y ${border(darkMode)}`}>
              {[...health]
                .reverse()
                .slice(0, 5)
                .map((record) => (
                  <li
                    key={record._id}
                    className={`flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-xs ${text.primary(
                      darkMode
                    )}`}
                  >
                    <span className="font-semibold">
                      {formatThaiDate(record.date)}
                    </span>
                    <span>น้ำหนัก {show(record.weight, " กก.")}</span>
                    <span>BMI {show(record.bmi)}</span>
                    <span>ความดัน {formatBloodPressure(record)}</span>
                    <span>
                      น้ำตาล {show(record.bloodSugar, " มก./ดล.")}
                      {record.bloodSugarType ? ` (${record.bloodSugarType})` : ""}
                    </span>
                    <span>ชีพจร {show(record.heartRate)}</span>
                  </li>
                ))}
            </ul>
          </>
        ) : failed.includes("health") ? (
          <p className={`mt-3 text-sm ${text.muted(darkMode)}`}>
            โหลดข้อมูลสุขภาพไม่สำเร็จ
          </p>
        ) : (
          <p className={`mt-3 text-sm ${text.muted(darkMode)}`}>
            ผู้ป่วยรายนี้ยังไม่มีบันทึกข้อมูลสุขภาพ
          </p>
        )}
      </section>

      <section
        aria-labelledby="mental-title"
        className={`border p-4 sm:p-5 ${radii.card} ${surface(darkMode)}`}
      >
        <h3
          id="mental-title"
          className={`text-sm font-bold ${text.primary(darkMode)}`}
        >
          สุขภาพจิตล่าสุด
        </h3>

        {latestMental ? (
          <>
            <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
              บันทึกเมื่อ {formatThaiDate(latestMental.date)}
            </p>

            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              {[
                {
                  key: "phq9",
                  label: "PHQ-9 (0–27)",
                  value: show(latestMental.phq9)
                },
                {
                  key: "st5",
                  label: "ST-5 (0–15)",
                  value: show(latestMental.st5)
                },
                {
                  key: "mood",
                  label: "อารมณ์",
                  value:
                    MOOD_LABELS[latestMental.mood] || show(latestMental.mood)
                }
              ].map((item) => (
                <div
                  key={item.key}
                  className={`rounded-xl p-3 ${surfaceMuted(darkMode)}`}
                >
                  <dt className={`text-xs ${text.muted(darkMode)}`}>
                    {item.label}
                  </dt>
                  <dd
                    className={`text-sm font-semibold ${text.primary(darkMode)}`}
                  >
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p
              className={`mt-3 flex items-center gap-1.5 text-xs ${text.muted(
                darkMode
              )}`}
            >
              <Brain size={13} aria-hidden="true" />
              แสดง {Math.min(mental.length, 100)} รายการล่าสุด
            </p>
          </>
        ) : failed.includes("mental") ? (
          <p className={`mt-3 text-sm ${text.muted(darkMode)}`}>
            โหลดข้อมูลสุขภาพจิตไม่สำเร็จ
          </p>
        ) : (
          <p className={`mt-3 text-sm ${text.muted(darkMode)}`}>
            ผู้ป่วยรายนี้ยังไม่มีบันทึกข้อมูลสุขภาพจิต
          </p>
        )}
      </section>
    </div>
  );
}
