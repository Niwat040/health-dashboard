import { useEffect, useState } from "react";
import { AlertCircle, Link2Off, RefreshCw, Users } from "lucide-react";

import {
  Card,
  ConfirmModal,
  SectionTitle,
  Button
} from "../../components/ui";
import { useTheme } from "../../context/ThemeContext";
import {
  createAssignment,
  endAssignment,
  getAdminUsers,
  getAssignments
} from "../../services/adminService";

const STATUS_FILTERS = [
  { value: "active", label: "ใช้งานอยู่" },
  { value: "ended", label: "สิ้นสุดแล้ว" },
  { value: "all", label: "ทั้งหมด" }
];

const STATUS_BADGE = {
  active: {
    label: "ใช้งานอยู่",
    light: "bg-green-100 text-green-700",
    dark: "bg-green-950 text-green-300"
  },
  ended: {
    label: "สิ้นสุดแล้ว",
    light: "bg-slate-200 text-slate-700",
    dark: "bg-zinc-800 text-slate-300"
  }
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

export default function Assignments() {
  const { darkMode } = useTheme();

  const [status, setStatus] = useState("active");
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [usersError, setUsersError] = useState("");

  const [form, setForm] = useState({ doctorId: "", patientId: "" });
  const [saving, setSaving] = useState(false);

  const [endTarget, setEndTarget] = useState(null);
  const [ending, setEnding] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  // รายชื่อแพทย์/ผู้ป่วยสำหรับเลือก (Admin Users API)
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getAdminUsers("doctor", { limit: 200 }),
      getAdminUsers("user", { limit: 200 })
    ])
      .then(([doctorData, patientData]) => {
        if (cancelled) return;

        setDoctors(Array.isArray(doctorData.users) ? doctorData.users : []);
        setPatients(Array.isArray(patientData.users) ? patientData.users : []);
        setUsersError("");
      })
      .catch((requestError) => {
        if (cancelled) return;

        setDoctors([]);
        setPatients([]);
        setUsersError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดรายชื่อแพทย์/ผู้ป่วยได้"
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    getAssignments({ status, limit: 200 })
      .then((data) => {
        if (cancelled) return;

        setAssignments(Array.isArray(data.assignments) ? data.assignments : []);
        setError("");
      })
      .catch((requestError) => {
        if (cancelled) return;

        setAssignments([]);
        setError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดรายการมอบหมายได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, reloadKey]);

  const reload = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  const handleStatusChange = (value) => {
    if (value === status) return;

    setLoading(true);
    setStatus(value);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await createAssignment({
        doctorId: form.doctorId,
        patientId: form.patientId
      });

      setForm({ doctorId: "", patientId: "" });
      setMessage("มอบหมายแพทย์เรียบร้อยแล้ว");

      if (status === "active" || status === "all") {
        const data = await getAssignments({ status, limit: 200 });
        setAssignments(Array.isArray(data.assignments) ? data.assignments : []);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถมอบหมายแพทย์ได้ กรุณาลองใหม่"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmEnd = async () => {
    if (!endTarget) return;

    setEnding(true);
    setError("");
    setMessage("");

    try {
      const updated = await endAssignment(endTarget._id);

      if (status === "all") {
        setAssignments((previous) =>
          previous.map((item) => (item._id === updated._id ? updated : item))
        );
      } else {
        setAssignments((previous) =>
          previous.filter((item) => item._id !== updated._id)
        );
      }

      setEndTarget(null);
      setMessage("สิ้นสุดการมอบหมายเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถสิ้นสุดการมอบหมายได้ กรุณาลองใหม่"
      );
    } finally {
      setEnding(false);
    }
  };

  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const fieldClass = `w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 ${
    darkMode
      ? "border-zinc-600 bg-zinc-900 text-white placeholder:text-slate-400 focus:ring-blue-500"
      : "border-slate-300 bg-white text-zinc-900 placeholder:text-slate-500 focus:ring-blue-500"
  }`;
  const activeFilterClass = "bg-blue-600 text-white border-blue-600";
  const inactiveFilterClass = darkMode
    ? "border-zinc-700 text-slate-300 hover:bg-zinc-800"
    : "border-slate-300 text-slate-700 hover:bg-slate-100";

  const doctorNameById = new Map(
    doctors.map((doctor) => [String(doctor._id), doctor.name])
  );
  const patientNameById = new Map(
    patients.map((patient) => [String(patient._id), patient.name])
  );

  const activeCount = assignments.filter(
    (assignment) => assignment.status === "active"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle
          title="การมอบหมายแพทย์"
          subtitle="ผู้ป่วยหนึ่งคนมีแพทย์ผู้ดูแลที่ใช้งานอยู่ได้ครั้งละหนึ่งคน"
        />

        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${inactiveFilterClass}`}
        >
          <RefreshCw size={15} />
          รีเฟรช
        </button>
      </div>

      {message && <p className="text-sm text-green-600">{message}</p>}

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-500">
          <AlertCircle size={16} />
          {error}
        </p>
      )}

      {usersError && (
        <p className="flex items-center gap-2 text-sm text-red-500">
          <AlertCircle size={16} />
          {usersError}
        </p>
      )}

      <Card>
        <h3 className="text-lg font-bold">มอบหมายแพทย์ให้ผู้ป่วย</h3>

        <form onSubmit={handleCreate} className="mt-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                className={`text-xs font-medium ${mutedText}`}
                htmlFor="assignment-doctor"
              >
                แพทย์ *
              </label>
              <select
                id="assignment-doctor"
                value={form.doctorId}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    doctorId: event.target.value
                  }))
                }
                required
                className={fieldClass}
              >
                <option value="">เลือกแพทย์</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.name} ({doctor.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className={`text-xs font-medium ${mutedText}`}
                htmlFor="assignment-patient"
              >
                ผู้ป่วย *
              </label>
              <select
                id="assignment-patient"
                value={form.patientId}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    patientId: event.target.value
                  }))
                }
                required
                className={fieldClass}
              >
                <option value="">เลือกผู้ป่วย</option>
                {patients.map((patient) => (
                  <option key={patient._id} value={patient._id}>
                    {patient.name} ({patient.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className={`text-xs ${mutedText}`}>
            รายชื่อดึงจาก Admin Users API — แพทย์ต้องเป็นบัญชีที่ได้รับการอนุมัติแล้ว
            มิฉะนั้นระบบจะแจ้งข้อผิดพลาดจาก Backend
          </p>

          <Button type="submit" disabled={saving}>
            {saving ? "กำลังบันทึก..." : "มอบหมาย"}
          </Button>
        </form>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => handleStatusChange(filter.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              status === filter.value ? activeFilterClass : inactiveFilterClass
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold">รายการมอบหมาย</h3>

          {!loading && (
            <span className={`text-xs ${mutedText}`}>
              ทั้งหมด {assignments.length} รายการ · ใช้งานอยู่ {activeCount}
            </span>
          )}
        </div>

        {loading ? (
          <p className={`mt-4 text-sm ${mutedText}`}>กำลังโหลดรายการมอบหมาย...</p>
        ) : assignments.length === 0 ? (
          <div
            className={`mt-4 flex flex-col items-center gap-2 py-6 text-center ${mutedText}`}
          >
            <Users size={28} />
            <p className="text-sm">ไม่มีรายการมอบหมายในสถานะนี้</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {assignments.map((assignment) => {
              const doctorName =
                doctorNameById.get(String(assignment.doctor)) ||
                String(assignment.doctor);
              const patientName =
                patientNameById.get(String(assignment.patient)) ||
                String(assignment.patient);
              const badge = STATUS_BADGE[assignment.status];

              return (
                <li
                  key={assignment._id}
                  className={`rounded-xl border p-4 ${
                    darkMode ? "border-zinc-700" : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{patientName}</p>
                      <p className={`mt-1 text-xs ${mutedText}`}>
                        แพทย์ผู้ดูแล: {doctorName}
                      </p>
                      <p className={`mt-1 text-xs ${mutedText}`}>
                        มอบหมายเมื่อ {formatDate(assignment.assignedAt)}
                        {assignment.endedAt
                          ? ` · สิ้นสุดเมื่อ ${formatDate(assignment.endedAt)}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {badge && (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            darkMode ? badge.dark : badge.light
                          }`}
                        >
                          {badge.label}
                        </span>
                      )}

                      {assignment.status === "active" && (
                        <button
                          type="button"
                          onClick={() => setEndTarget(assignment)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                        >
                          <Link2Off size={13} />
                          สิ้นสุดการมอบหมาย
                        </button>
                      )}
                    </div>
                  </div>

                  {assignment.note && (
                    <p className={`mt-2 text-xs ${mutedText}`}>
                      หมายเหตุ: {assignment.note}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <ConfirmModal
        isOpen={Boolean(endTarget)}
        title="สิ้นสุดการมอบหมายนี้?"
        message="แพทย์จะไม่เห็นผู้ป่วยรายนี้อีก และไม่สามารถเข้าถึงข้อมูลผู้ป่วยได้ ประวัติการมอบหมายยังถูกเก็บไว้"
        confirmText="สิ้นสุดการมอบหมาย"
        cancelText="ยกเลิก"
        loading={ending}
        onConfirm={handleConfirmEnd}
        onCancel={() => {
          if (!ending) setEndTarget(null);
        }}
      />
    </div>
  );
}
