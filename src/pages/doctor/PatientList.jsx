import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RefreshCw, Search, Stethoscope, Users, X } from "lucide-react";

import { DoctorPageHeader, PatientTable, StatePanel } from "../../components/doctor";
import { Input } from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import {
  accent,
  border,
  container,
  focusRing,
  ghostButton,
  iconTile,
  layout,
  radii,
  surface,
  text
} from "../../design/designTokens";
import { getMyPatients } from "../../services/doctorService";

export default function PatientList() {
  const { darkMode } = useTheme();
  const [searchParams] = useSearchParams();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getMyPatients()
      .then((data) => {
        if (cancelled) return;

        setPatients(Array.isArray(data.patients) ? data.patients : []);
        setError("");
        setForbidden(false);
      })
      .catch((requestError) => {
        if (cancelled) return;

        setPatients([]);
        setForbidden(requestError.response?.status === 403);
        setError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดรายชื่อผู้ป่วยได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  const filteredPatients = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) return patients;

    return patients.filter((patient) =>
      String(patient.name || "").toLowerCase().includes(keyword)
    );
  }, [patients, query]);

  return (
    <div className={`${layout.page} ${container}`}>
      <DoctorPageHeader
        eyebrow="พื้นที่แพทย์"
        title="ผู้ป่วยของฉัน"
        subtitle="เฉพาะผู้ป่วยที่ได้รับมอบหมายและยังอยู่ในความดูแลของคุณ"
        icon={<Stethoscope size={22} />}
        actions={
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            รีเฟรช
          </button>
        }
      />

      {error && (
        <StatePanel
          variant={forbidden ? "forbidden" : "error"}
          title={
            forbidden
              ? "บัญชีนี้ยังไม่มีสิทธิ์แพทย์"
              : "โหลดรายชื่อผู้ป่วยไม่สำเร็จ"
          }
          message={
            forbidden
              ? error ||
                "เฉพาะบัญชีแพทย์ที่ได้รับการอนุมัติจึงเข้าถึงข้อมูลผู้ป่วยได้"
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
              ลองอีกครั้ง
            </button>
          }
        />
      )}

      {/* Patient count + toolbar */}
      <section
        aria-label="รายชื่อผู้ป่วย"
        className={`border p-4 sm:p-5 ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className={iconTile(darkMode)}>
              <Users size={22} />
            </div>

            <div>
              <p className={`text-xs ${text.muted(darkMode)}`}>
                ผู้ป่วยทั้งหมดในความดูแล
              </p>
              <p
                className={`text-2xl font-bold leading-none ${text.primary(
                  darkMode
                )}`}
              >
                {loading ? "…" : patients.length}
              </p>
            </div>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={16}
              aria-hidden="true"
              className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${
                darkMode ? "text-slate-500" : "text-slate-400"
              }`}
            />

            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ค้นหาชื่อผู้ป่วย"
              aria-label="ค้นหาชื่อผู้ป่วย"
              className="pl-10 pr-10"
              disabled={loading || patients.length === 0}
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="ล้างคำค้นหา"
                className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 ${
                  darkMode
                    ? "text-slate-400 hover:bg-zinc-800"
                    : "text-slate-500 hover:bg-slate-100"
                } ${focusRing(darkMode)}`}
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {!loading && patients.length > 0 && (
          <p className={`mt-3 text-xs ${text.muted(darkMode)}`}>
            แสดง {filteredPatients.length} จาก {patients.length} รายการ
          </p>
        )}

        <div className="mt-4">
          {loading ? (
            <StatePanel variant="loading" message="กำลังโหลดรายชื่อผู้ป่วย..." />
          ) : error ? (
            <StatePanel
              variant="empty"
              title="ยังไม่มีรายชื่อให้แสดง"
              message="รายชื่อจะปรากฏเมื่อเชื่อมต่อข้อมูลผู้ป่วยได้สำเร็จ"
            />
          ) : patients.length === 0 ? (
            <StatePanel
              variant="empty"
              title="ยังไม่มีผู้ป่วยที่ได้รับมอบหมาย"
              message="กรุณาติดต่อผู้ดูแลระบบเพื่อขอรับการมอบหมายผู้ป่วย"
            />
          ) : filteredPatients.length === 0 ? (
            <StatePanel
              variant="info"
              title="ไม่พบผู้ป่วยที่ตรงกับคำค้นหา"
              message={`ไม่มีรายชื่อที่ตรงกับ “${query.trim()}” ลองใช้คำค้นหาอื่น`}
              action={
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
                >
                  ล้างคำค้นหา
                </button>
              }
            />
          ) : (
            <PatientTable patients={filteredPatients} />
          )}
        </div>

        <p className={`mt-3 text-xs ${text.muted(darkMode)}`}>
          ระบบแสดงเฉพาะชื่อผู้ป่วยและวันที่มอบหมาย — ไม่มีอายุ เพศ HN
          หรือข้อมูลสุขภาพในหน้านี้
        </p>
      </section>

      <div className={`flex items-start gap-2 border p-3 text-xs ${radii.control} ${border(darkMode)} ${accent.text(darkMode)}`}>
        <p>
          ข้อมูลสุขภาพของผู้ป่วย (น้ำหนัก BMI ความดัน น้ำตาล ชีพจร PHQ-9 ST-5)
          ยังไม่เปิดให้แพทย์เข้าถึงผ่าน API
        </p>
      </div>
    </div>
  );
}
