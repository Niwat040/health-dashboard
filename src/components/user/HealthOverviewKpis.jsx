import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import { Activity, Heart, Scale, Gauge, ArrowUpRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import {
  iconTile,
  kpiValue,
  radii,
  surface,
  text
} from "../../design/designTokens";

function formatShortDate(dateValue, isEn) {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(isEn ? "en-GB" : "th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit"
  });
}

function isValidNumber(v) {
  return v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
}

function formatBloodPressure(record) {
  if (!record) return null;
  if (isValidNumber(record.systolicBP) && isValidNumber(record.diastolicBP)) {
    return `${Number(record.systolicBP)}/${Number(record.diastolicBP)}`;
  }
  if (
    record.bloodPressure !== null &&
    record.bloodPressure !== undefined &&
    String(record.bloodPressure).trim() !== ""
  ) {
    return String(record.bloodPressure).trim();
  }
  return null;
}

export default function HealthOverviewKpis({ latestRecord, loading }) {
  const { darkMode } = useTheme();
  const { token } = useAuth();
  const { language } = useLanguage();
  const isEn = language === "en";
  const [liveHeartRate, setLiveHeartRate] = useState(null);

  useEffect(() => {
    if (!token) return;

    const socket = io("http://localhost:5000", {
      auth: { token },
      transports: ["websocket"]
    });

    socket.on("heart-rate:live", (reading) => {
      if (reading && Number.isFinite(Number(reading.bpm))) {
        setLiveHeartRate(reading);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  if (loading) {
    return (
      <section
        aria-label={isEn ? "Latest Health Overview" : "ภาพรวมสุขภาพล่าสุด"}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`animate-pulse border p-5 ${radii.card} ${surface(darkMode)}`}
          >
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-zinc-700" />
            <div className="mt-4 h-8 w-28 rounded bg-slate-200 dark:bg-zinc-700" />
            <div className="mt-3 h-3 w-32 rounded bg-slate-200 dark:bg-zinc-700" />
          </div>
        ))}
      </section>
    );
  }

  const recordedDate = latestRecord ? formatShortDate(latestRecord.date, isEn) : null;
  const bpValue = formatBloodPressure(latestRecord);
  const hrValue = liveHeartRate
    ? String(liveHeartRate.bpm)
    : isValidNumber(latestRecord?.heartRate)
      ? String(Number(latestRecord.heartRate))
      : null;

  const standardItems = [
    {
      key: "weight",
      label: isEn ? "Weight" : "น้ำหนัก",
      value: isValidNumber(latestRecord?.weight)
        ? Number(latestRecord.weight).toFixed(1)
        : null,
      unit: "kg",
      icon: <Scale size={18} />,
      date: recordedDate
    },
    {
      key: "bmi",
      label: "BMI",
      value: isValidNumber(latestRecord?.bmi)
        ? Number(latestRecord.bmi).toFixed(1)
        : null,
      unit: "kg/m²",
      icon: <Activity size={18} />,
      date: recordedDate
    },
    {
      key: "bp",
      label: isEn ? "Blood Pressure" : "ความดันโลหิต",
      value: bpValue,
      unit: "mmHg",
      icon: <Gauge size={18} />,
      date: recordedDate
    }
  ];

  return (
    <section
      aria-label={isEn ? "Latest Health Overview" : "ภาพรวมสุขภาพล่าสุด"}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {standardItems.map((item) => (
        <article
          key={item.key}
          className={`flex flex-col justify-between border p-5 transition-colors ${radii.card} ${surface(
            darkMode
          )}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className={iconTile(darkMode, "h-9 w-9 rounded-full")} aria-hidden="true">
                {item.icon}
              </div>
              <p className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                {item.label}
              </p>
            </div>
            <Link
              to="/records"
              aria-label={isEn ? "Update health record" : "อัปเดตข้อมูลสุขภาพ"}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                darkMode
                  ? "bg-[#1A2722] text-[#A8E6CF] hover:bg-[#23352E]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="mt-5">
            {item.value !== null ? (
              <div className="flex items-baseline gap-1.5">
                <span className={`${kpiValue} ${text.primary(darkMode)}`}>
                  {item.value}
                </span>
                <span className={`text-sm font-medium ${text.muted(darkMode)}`}>
                  {item.unit}
                </span>
              </div>
            ) : (
              <p className={`text-sm font-medium ${text.muted(darkMode)}`}>
                {isEn ? "No data yet" : "ยังไม่มีข้อมูล"}
              </p>
            )}
          </div>

          <p className={`mt-3 text-xs ${text.muted(darkMode)}`}>
            {item.value !== null && item.date
              ? isEn
                ? `Recorded: ${item.date}`
                : `บันทึกล่าสุด: ${item.date}`
              : isEn
                ? "Waiting for health record"
                : "รอการบันทึกข้อมูลสุขภาพ"}
          </p>
        </article>
      ))}

      {/* Heart Rate Ring Card (Soft Minimal Ring Gauge + Live Socket.IO) */}
      <article
        className={`relative flex flex-col items-center justify-center border p-5 text-center transition-colors ${radii.card} ${surface(
          darkMode
        )}`}
      >
        {liveHeartRate && (
          <span
            className={`absolute right-4 top-4 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              darkMode
                ? "bg-[#A8E6CF]/15 text-[#A8E6CF]"
                : "bg-emerald-500/15 text-emerald-600"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 animate-ping rounded-full ${
                darkMode ? "bg-[#A8E6CF]" : "bg-emerald-500"
              }`}
            />
            LIVE
          </span>
        )}
        <div
          className={`flex h-28 w-28 flex-col items-center justify-center rounded-full border-[5px] ${
            hrValue
              ? darkMode
                ? "border-[#A8E6CF] bg-[#A8E6CF]/[0.07] shadow-[0_0_24px_rgba(168,230,207,0.22)]"
                : "border-lime-400 bg-lime-50/30"
              : darkMode
                ? "border-[#253630] bg-[#1A2722]/60"
                : "border-slate-200 bg-slate-50"
          }`}
        >
          <Heart
            size={16}
            className="mb-0.5 fill-red-500 text-red-500"
            aria-hidden="true"
          />
          <span className={`text-2xl font-bold leading-none ${text.primary(darkMode)}`}>
            {hrValue ?? "—"}
          </span>
          <span className={`mt-1 text-[11px] font-medium uppercase tracking-wide ${text.muted(darkMode)}`}>
            BPM
          </span>
        </div>

        <p className={`mt-2.5 text-xs ${text.muted(darkMode)}`}>
          {liveHeartRate
            ? isEn
              ? "Live from Mobile App"
              : "ชีพจรเรียลไทม์จากแอปมือถือ"
            : hrValue && recordedDate
              ? isEn
                ? `Heart Rate · ${recordedDate}`
                : `ชีพจร · ${recordedDate}`
              : isEn
                ? "Heart Rate · No data"
                : "ชีพจร · ยังไม่มีข้อมูล"}
        </p>
      </article>
    </section>
  );
}
