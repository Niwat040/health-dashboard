import { useEffect, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2
} from "lucide-react";

import { Button, ConfirmModal } from "../ui";
import { useTheme } from "../../context/ThemeContext";
import {
  border,
  dangerText,
  field,
  fieldLabel,
  focusRing,
  ghostButton,
  radii,
  surfaceMuted,
  tab,
  text
} from "../../design/designTokens";
import {
  createPatientFollowUp,
  deletePatientFollowUp,
  getPatientAssessments,
  getPatientFollowUps,
  updatePatientFollowUp
} from "../../services/doctorService";
import SectionCard from "./SectionCard";
import StatePanel from "./StatePanel";
import StatusBanner from "./StatusBanner";

const STATUS_FILTERS = [
  { value: "pending", label: "รอดำเนินการ" },
  { value: "completed", label: "เสร็จแล้ว" },
  { value: "cancelled", label: "ยกเลิก" },
  { value: "all", label: "ทั้งหมด" }
];

const STATUS_LABELS = {
  pending: "รอดำเนินการ",
  completed: "เสร็จแล้ว",
  cancelled: "ยกเลิก"
};

const EMPTY_FORM = {
  dueDate: "",
  note: "",
  assessment: ""
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("th-TH", { dateStyle: "medium" });
};

const formatDateTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

const toDateInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

export default function FollowUpSection({ patientId }) {
  const { darkMode } = useTheme();

  const [status, setStatus] = useState("pending");
  const [followUps, setFollowUps] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [forbidden, setForbidden] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getPatientFollowUps(patientId, { status })
      .then((data) => {
        if (cancelled) return;

        setFollowUps(Array.isArray(data.followUps) ? data.followUps : []);
        setError("");
        setForbidden(false);
      })
      .catch((requestError) => {
        if (cancelled) return;

        setFollowUps([]);
        setForbidden(requestError.response?.status === 403);
        setError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดรายการติดตามได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [patientId, status, reloadKey]);

  useEffect(() => {
    let cancelled = false;

    getPatientAssessments(patientId, { limit: 100 })
      .then((data) => {
        if (cancelled) return;

        setAssessments(Array.isArray(data.assessments) ? data.assessments : []);
      })
      .catch(() => {
        if (cancelled) return;

        setAssessments([]);
      });

    return () => {
      cancelled = true;
    };
  }, [patientId]);

  const reload = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  const handleStatusChange = (value) => {
    if (value === status) return;

    setLoading(true);
    setStatus(value);
  };

  const handleFormChange = (fieldName, value) => {
    setForm((previous) => ({ ...previous, [fieldName]: value }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        dueDate: form.dueDate,
        note: form.note.trim()
      };

      if (form.assessment) {
        payload.assessment = form.assessment;
      }

      await createPatientFollowUp(patientId, payload);

      setForm(EMPTY_FORM);
      setShowForm(false);
      setMessage("สร้างรายการติดตามเรียบร้อยแล้ว");

      if (status === "pending" || status === "all") {
        const data = await getPatientFollowUps(patientId, { status });
        setFollowUps(Array.isArray(data.followUps) ? data.followUps : []);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถสร้างรายการติดตามได้ กรุณาลองใหม่"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (followUp) => {
    setEditingId(followUp._id);
    setEditForm({
      dueDate: toDateInput(followUp.dueDate),
      note: followUp.note || "",
      assessment: followUp.assessment || ""
    });
    setError("");
    setMessage("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm(EMPTY_FORM);
  };

  const handleEditChange = (fieldName, value) => {
    setEditForm((previous) => ({ ...previous, [fieldName]: value }));
  };

  const handleSaveEdit = async (id) => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updatePatientFollowUp(patientId, id, {
        dueDate: editForm.dueDate,
        note: editForm.note.trim()
      });

      setFollowUps((previous) =>
        previous.map((item) => (item._id === id ? updated : item))
      );
      setEditingId(null);
      setMessage("แก้ไขรายการติดตามเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถแก้ไขรายการติดตามได้ กรุณาลองใหม่"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChangeStatus = async (followUp, nextStatus) => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updatePatientFollowUp(patientId, followUp._id, {
        status: nextStatus
      });

      if (status === "all") {
        setFollowUps((previous) =>
          previous.map((item) => (item._id === followUp._id ? updated : item))
        );
      } else {
        setFollowUps((previous) =>
          previous.filter((item) => item._id !== followUp._id)
        );
      }

      setMessage(
        `อัปเดตสถานะเป็น "${STATUS_LABELS[nextStatus]}" เรียบร้อยแล้ว`
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถเปลี่ยนสถานะรายการติดตามได้ กรุณาลองใหม่"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      await deletePatientFollowUp(patientId, deleteTarget._id);

      setFollowUps((previous) =>
        previous.filter((item) => item._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
      setMessage("ลบรายการติดตามเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถลบรายการติดตามได้ กรุณาลองใหม่"
      );
    } finally {
      setDeleting(false);
    }
  };

  const formWrapper = `mt-4 space-y-3 border p-4 ${radii.control} ${surfaceMuted(
    darkMode
  )} ${border(darkMode)}`;

  return (
    <SectionCard
      icon={<CalendarClock size={20} />}
      title="การติดตามผล"
      subtitle="นัดติดตามและจัดการสถานะของผู้ป่วยรายนี้"
      actions={
        <>
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className={`${ghostButton(darkMode)} ${focusRing(darkMode)}`}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            รีเฟรช
          </button>

          <Button
            onClick={() => {
              setShowForm((previous) => !previous);
              setError("");
              setMessage("");
            }}
            className={`inline-flex items-center gap-1.5 ${focusRing(darkMode)}`}
          >
            <Plus size={16} />
            เพิ่มการติดตาม
          </Button>
        </>
      }
    >
      <div
        role="group"
        aria-label="กรองตามสถานะการติดตาม"
        className="flex flex-wrap gap-2"
      >
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={status === filter.value}
            onClick={() => handleStatusChange(filter.value)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${focusRing(
              darkMode
            )} ${status === filter.value ? tab.active : tab.inactive(darkMode)}`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-3">
        {message && <StatusBanner variant="success">{message}</StatusBanner>}

        {error && (
          <StatusBanner variant="error">
            {error}
            {forbidden && " — คุณไม่มีสิทธิ์เข้าถึงผู้ป่วยรายนี้"}
          </StatusBanner>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className={formWrapper}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={fieldLabel(darkMode)} htmlFor="follow-up-due-date">
                วันที่นัดติดตาม *
              </label>
              <input
                id="follow-up-due-date"
                type="date"
                value={form.dueDate}
                onChange={(event) =>
                  handleFormChange("dueDate", event.target.value)
                }
                required
                className={`mt-1 ${field(darkMode)}`}
              />
            </div>

            <div>
              <label
                className={fieldLabel(darkMode)}
                htmlFor="follow-up-assessment"
              >
                อ้างอิงการประเมิน (ไม่บังคับ)
              </label>
              <select
                id="follow-up-assessment"
                value={form.assessment}
                onChange={(event) =>
                  handleFormChange("assessment", event.target.value)
                }
                className={`mt-1 ${field(darkMode)}`}
              >
                <option value="">ไม่ระบุ</option>
                {assessments.map((assessment) => (
                  <option key={assessment._id} value={assessment._id}>
                    {formatDate(assessment.visitDate)} — {assessment.diagnosis}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={fieldLabel(darkMode)} htmlFor="follow-up-note">
              หมายเหตุ (ไม่บังคับ)
            </label>
            <textarea
              id="follow-up-note"
              value={form.note}
              onChange={(event) => handleFormChange("note", event.target.value)}
              rows={2}
              maxLength={1000}
              className={`mt-1 ${field(darkMode)}`}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
            <Button
              type="button"
              disabled={saving}
              onClick={() => {
                setShowForm(false);
                setForm(EMPTY_FORM);
              }}
              className="bg-slate-500 hover:bg-slate-600"
            >
              ยกเลิก
            </Button>
          </div>
        </form>
      )}

      <div className="mt-4">
        {loading ? (
          <StatePanel variant="loading" message="กำลังโหลดรายการติดตาม..." />
        ) : followUps.length === 0 ? (
          <StatePanel
            variant="empty"
            title="ไม่มีรายการติดตามในสถานะนี้"
            message="เปลี่ยนตัวกรองสถานะ หรือสร้างรายการติดตามใหม่ให้ผู้ป่วยรายนี้"
          />
        ) : (
          <ul className="space-y-3">
            {followUps.map((followUp) => (
              <li
                key={followUp._id}
                className={`border p-4 ${radii.control} ${surfaceMuted(
                  darkMode
                )} ${border(darkMode)}`}
              >
                {editingId === followUp._id ? (
                  <div className="space-y-3">
                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-due-${followUp._id}`}
                      >
                        วันที่นัดติดตาม *
                      </label>
                      <input
                        id={`edit-due-${followUp._id}`}
                        type="date"
                        value={editForm.dueDate}
                        onChange={(event) =>
                          handleEditChange("dueDate", event.target.value)
                        }
                        required
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-note-${followUp._id}`}
                      >
                        หมายเหตุ
                      </label>
                      <textarea
                        id={`edit-note-${followUp._id}`}
                        value={editForm.note}
                        onChange={(event) =>
                          handleEditChange("note", event.target.value)
                        }
                        rows={2}
                        maxLength={1000}
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSaveEdit(followUp._id)}
                      >
                        {saving ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
                      </Button>
                      <Button
                        type="button"
                        disabled={saving}
                        onClick={handleCancelEdit}
                        className="bg-slate-500 hover:bg-slate-600"
                      >
                        ยกเลิก
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold ${text.primary(
                            darkMode
                          )}`}
                        >
                          นัดติดตาม {formatDate(followUp.dueDate)}
                        </p>
                        <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                          สถานะ:{" "}
                          {STATUS_LABELS[followUp.status] || followUp.status}
                          {followUp.completedAt
                            ? ` · เสร็จเมื่อ ${formatDateTime(
                                followUp.completedAt
                              )}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(followUp)}
                          className={`inline-flex items-center gap-1 rounded-md text-xs font-medium hover:underline ${focusRing(
                            darkMode
                          )} ${darkMode ? "text-blue-400" : "text-blue-600"}`}
                        >
                          <Pencil size={13} />
                          แก้ไข
                        </button>

                        {followUp.status !== "completed" && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              handleChangeStatus(followUp, "completed")
                            }
                            className={`inline-flex items-center gap-1 rounded-md text-xs font-medium hover:underline disabled:opacity-50 ${focusRing(
                              darkMode
                            )} ${
                              darkMode ? "text-emerald-400" : "text-emerald-600"
                            }`}
                          >
                            <CheckCircle2 size={13} />
                            ทำเสร็จแล้ว
                          </button>
                        )}

                        {followUp.status === "completed" && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              handleChangeStatus(followUp, "pending")
                            }
                            className={`rounded-md text-xs font-medium hover:underline disabled:opacity-50 ${focusRing(
                              darkMode
                            )} ${darkMode ? "text-amber-400" : "text-amber-600"}`}
                          >
                            เปิดใหม่
                          </button>
                        )}

                        {followUp.status !== "cancelled" && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              handleChangeStatus(followUp, "cancelled")
                            }
                            className={`rounded-md text-xs font-medium hover:underline disabled:opacity-50 ${focusRing(
                              darkMode
                            )} ${darkMode ? "text-amber-400" : "text-amber-600"}`}
                          >
                            ยกเลิกนัด
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(followUp)}
                          className={`inline-flex items-center gap-1 rounded-md text-xs font-medium hover:underline ${focusRing(
                            darkMode
                          )} ${dangerText(darkMode)}`}
                        >
                          <Trash2 size={13} />
                          ลบ
                        </button>
                      </div>
                    </div>

                    {followUp.note && (
                      <p
                        className={`mt-2 whitespace-pre-line text-sm ${text.primary(
                          darkMode
                        )}`}
                      >
                        {followUp.note}
                      </p>
                    )}

                    {followUp.assessment && (
                      <p className={`mt-2 text-xs ${text.subtle(darkMode)}`}>
                        อ้างอิงการประเมิน: {followUp.assessment}
                      </p>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="ลบรายการติดตามนี้?"
        message="รายการติดตามจะถูกลบถาวรและไม่สามารถกู้คืนได้"
        confirmText="ลบ"
        cancelText="ยกเลิก"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </SectionCard>
  );
}
