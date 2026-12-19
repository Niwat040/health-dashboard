import { Link } from "react-router-dom";
import { CalendarClock, ChevronRight, UserRound } from "lucide-react";

import PatientCard from "./PatientCard";
import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  border,
  focusRing,
  radii,
  rowHover,
  surface,
  text
} from "../../design/designTokens";
import { formatThaiDate } from "../../utils/formatDate";

// ตารางผู้ป่วย (desktop) และการ์ด (mobile)
// แสดงเฉพาะชื่อและวันที่มอบหมายที่ API ส่งมาให้แพทย์
export default function PatientTable({ patients }) {
  const { darkMode } = useTheme();

  return (
    <>
      <div
        className={`hidden overflow-hidden border md:block ${radii.card} ${surface(
          darkMode
        )}`}
      >
        <table className="w-full text-left text-sm">
          <caption className="sr-only">รายชื่อผู้ป่วยที่ได้รับมอบหมาย</caption>

          <thead>
            <tr
              className={`border-b text-xs uppercase tracking-wide ${border(
                darkMode
              )} ${text.muted(darkMode)}`}
            >
              <th scope="col" className="px-4 py-3 font-semibold">
                ผู้ป่วย
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                วันที่ได้รับมอบหมาย
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                การจัดการ
              </th>
            </tr>
          </thead>

          <tbody>
            {patients.map((patient) => (
              <tr
                key={patient.patientId}
                className={`border-b transition-colors last:border-b-0 ${border(
                  darkMode
                )} ${rowHover(darkMode)}`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${accent.softBg(
                        darkMode
                      )}`}
                    >
                      {String(patient.name || "?")
                        .trim()
                        .charAt(0)
                        .toUpperCase() || <UserRound size={15} />}
                    </span>

                    <span
                      className={`min-w-0 truncate font-medium ${text.primary(
                        darkMode
                      )}`}
                      title={patient.name}
                    >
                      {patient.name}
                    </span>
                  </div>
                </td>

                <td className={`px-4 py-3 ${text.muted(darkMode)}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock size={14} aria-hidden="true" />
                    {formatThaiDate(patient.assignedAt)}
                  </span>
                </td>

                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/doctor/patients/${patient.patientId}`}
                    aria-label={`เปิดข้อมูลผู้ป่วย ${patient.name}`}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium ${accent.text(
                      darkMode
                    )} hover:underline ${focusRing(darkMode)}`}
                  >
                    View Patient
                    <ChevronRight size={15} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden">
        <ul className="grid gap-3">
          {patients.map((patient) => (
            <li key={patient.patientId}>
              <PatientCard patient={patient} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
