import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, ArrowUpDown, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import StatePanel from "../doctor/StatePanel";
import {
  border,
  divider,
  focusRing,
  iconTile,
  radii,
  sectionTitle,
  surface,
  surfaceMuted,
  text
} from "../../design/designTokens";

function formatDateByLang(dateValue, isEn) {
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

function formatBP(rec) {
  if (isValidNumber(rec.systolicBP) && isValidNumber(rec.diastolicBP)) {
    return `${Number(rec.systolicBP)}/${Number(rec.diastolicBP)} mmHg`;
  }
  if (rec.bloodPressure !== null && rec.bloodPressure !== undefined && String(rec.bloodPressure).trim() !== "") {
    return `${rec.bloodPressure} mmHg`;
  }
  return "—";
}

function formatSugar(rec) {
  if (!isValidNumber(rec.bloodSugar)) return "—";
  const unit = rec.bloodSugarType === "HbA1c" ? "%" : "mg/dL";
  const typeLabel = rec.bloodSugarType ? ` (${rec.bloodSugarType})` : "";
  return `${Number(rec.bloodSugar)} ${unit}${typeLabel}`;
}

export default function RecentRecordsSection({ sortedRecords, loading }) {
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";
  const [sortOrder, setSortOrder] = useState("desc");

  const displayRecords = useMemo(() => {
    const list =
      sortOrder === "desc" ? [...sortedRecords].reverse() : [...sortedRecords];
    return list.slice(0, 8);
  }, [sortedRecords, sortOrder]);

  return (
    <section
      aria-label="ประวัติข้อมูลสุขภาพ"
      className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={iconTile(darkMode, "h-10 w-10")} aria-hidden="true">
            <ClipboardList size={20} />
          </div>
          <div>
            <h2 className={sectionTitle(darkMode)}>
              {isEn ? "Health Records" : "ประวัติข้อมูลสุขภาพ (Health Records)"}
            </h2>
            <p className={`text-xs ${text.muted(darkMode)}`}>
              {isEn
                ? "Showing up to 8 latest records · Sorted by date"
                : "แสดงรายการล่าสุดสูงสุด 8 รายการ · เรียงตามวันที่"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${border(
              darkMode
            )} ${text.primary(darkMode)} ${focusRing(darkMode)}`}
          >
            <ArrowUpDown size={14} aria-hidden="true" />
            <span>
              {sortOrder === "desc"
                ? isEn
                  ? "Newest first"
                  : "ใหม่ไปเก่า"
                : isEn
                  ? "Oldest first"
                  : "เก่าไปใหม่"}
            </span>
          </button>

          <Link
            to="/records"
            className={`inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400 ${focusRing(
              darkMode
            )}`}
          >
            <span>{isEn ? "Manage all" : "จัดการทั้งหมด"}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-5">
          <StatePanel
            variant="loading"
            message={isEn ? "Loading health records..." : "กำลังโหลดประวัติข้อมูลสุขภาพ..."}
          />
        </div>
      ) : displayRecords.length === 0 ? (
        <div
          className={`mt-5 rounded-xl border p-6 text-center ${border(darkMode)} ${surfaceMuted(
            darkMode
          )}`}
        >
          <p className={`text-sm font-medium ${text.primary(darkMode)}`}>
            {isEn ? "No health records yet" : "ยังไม่มีประวัติข้อมูลสุขภาพ"}
          </p>
          <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
            {isEn
              ? "Click 'Add Health Record' to create your first entry."
              : "กดปุ่ม “บันทึกข้อมูลสุขภาพ” เพื่อเพิ่มรายการแรกของคุณ"}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="mt-5 hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className={`border-b text-xs uppercase ${divider(darkMode)} ${text.muted(darkMode)}`}>
                  <th className="py-2.5 pr-4 font-semibold">{isEn ? "Date" : "วันที่"}</th>
                  <th className="py-2.5 px-4 font-semibold">{isEn ? "Weight" : "น้ำหนัก"}</th>
                  <th className="py-2.5 px-4 font-semibold">BMI</th>
                  <th className="py-2.5 px-4 font-semibold">{isEn ? "Blood Pressure" : "ความดันโลหิต"}</th>
                  <th className="py-2.5 px-4 font-semibold">{isEn ? "Blood Sugar" : "น้ำตาลในเลือด"}</th>
                  <th className="py-2.5 pl-4 font-semibold">{isEn ? "Heart Rate" : "ชีพจร"}</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${divider(darkMode)}`}>
                {displayRecords.map((rec) => (
                  <tr key={rec._id}>
                    <td className={`py-3 pr-4 font-medium ${text.primary(darkMode)}`}>
                      {formatDateByLang(rec.date, isEn)}
                    </td>
                    <td className={`py-3 px-4 ${text.primary(darkMode)}`}>
                      {isValidNumber(rec.weight) ? `${Number(rec.weight).toFixed(1)} kg` : "—"}
                    </td>
                    <td className={`py-3 px-4 ${text.primary(darkMode)}`}>
                      {isValidNumber(rec.bmi) ? Number(rec.bmi).toFixed(1) : "—"}
                    </td>
                    <td className={`py-3 px-4 ${text.primary(darkMode)}`}>
                      {formatBP(rec)}
                    </td>
                    <td className={`py-3 px-4 ${text.primary(darkMode)}`}>
                      {formatSugar(rec)}
                    </td>
                    <td className={`py-3 pl-4 ${text.primary(darkMode)}`}>
                      {isValidNumber(rec.heartRate) ? `${Number(rec.heartRate)} bpm` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="mt-5 space-y-3 md:hidden">
            {displayRecords.map((rec) => (
              <div
                key={rec._id}
                className={`rounded-xl border p-4 space-y-2 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                    {formatDateByLang(rec.date, isEn)}
                  </span>
                  {isValidNumber(rec.bmi) && (
                    <span className={`text-xs font-medium ${text.muted(darkMode)}`}>
                      BMI {Number(rec.bmi).toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className={text.muted(darkMode)}>{isEn ? "Weight: " : "น้ำหนัก: "}</span>
                    <strong className={text.primary(darkMode)}>
                      {isValidNumber(rec.weight) ? `${Number(rec.weight).toFixed(1)} kg` : "—"}
                    </strong>
                  </div>
                  <div>
                    <span className={text.muted(darkMode)}>{isEn ? "HR: " : "ชีพจร: "}</span>
                    <strong className={text.primary(darkMode)}>
                      {isValidNumber(rec.heartRate) ? `${Number(rec.heartRate)} bpm` : "—"}
                    </strong>
                  </div>
                  <div>
                    <span className={text.muted(darkMode)}>{isEn ? "BP: " : "ความดัน: "}</span>
                    <strong className={text.primary(darkMode)}>{formatBP(rec)}</strong>
                  </div>
                  <div>
                    <span className={text.muted(darkMode)}>{isEn ? "Sugar: " : "น้ำตาล: "}</span>
                    <strong className={text.primary(darkMode)}>{formatSugar(rec)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
