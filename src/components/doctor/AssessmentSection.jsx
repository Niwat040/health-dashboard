import { useEffect, useState } from "react";
import {
  ClipboardList,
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
  text
} from "../../design/designTokens";
import {
  createPatientAssessment,
  deletePatientAssessment,
  getPatientAssessments,
  updatePatientAssessment
} from "../../services/doctorService";
import SectionCard from "./SectionCard";
import StatePanel from "./StatePanel";
import StatusBanner from "./StatusBanner";

const EMPTY_FORM = {
  visitDate: "",
  chiefComplaint: "",
  diagnosis: "",
  plan: ""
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

// แปลง ISO เป็นรูปแบบที่ <input type="datetime-local"> รับ
const toLocalInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export default function AssessmentSection({ patientId }) {
  const { darkMode } = useTheme();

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

    getPatientAssessments(patientId)
      .then((data) => {
        if (cancelled) return;

        setAssessments(Array.isArray(data.assessments) ? data.assessments : []);
        setError("");
        setForbidden(false);
      })
      .catch((requestError) => {
        if (cancelled) return;

        setAssessments([]);
        setForbidden(requestError.response?.status === 403);
        setError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดการประเมินได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [patientId, reloadKey]);

  const reload = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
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
        chiefComplaint: form.chiefComplaint.trim(),
        diagnosis: form.diagnosis.trim(),
        plan: form.plan.trim()
      };

      if (form.visitDate) {
        payload.visitDate = form.visitDate;
      }

      const created = await createPatientAssessment(patientId, payload);

      setAssessments((previous) => [created, ...previous]);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setMessage("บันทึกการประเมินเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถบันทึกการประเมินได้ กรุณาลองใหม่"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (assessment) => {
    setEditingId(assessment._id);
    setEditForm({
      visitDate: toLocalInput(assessment.visitDate),
      chiefComplaint: assessment.chiefComplaint || "",
      diagnosis: assessment.diagnosis || "",
      plan: assessment.plan || ""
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
      const payload = {
        chiefComplaint: editForm.chiefComplaint.trim(),
        diagnosis: editForm.diagnosis.trim(),
        plan: editForm.plan.trim()
      };

      if (editForm.visitDate) {
        payload.visitDate = editForm.visitDate;
      }

      const updated = await updatePatientAssessment(patientId, id, payload);

      setAssessments((previous) =>
        previous.map((item) => (item._id === id ? updated : item))
      );
      setEditingId(null);
      setMessage("แก้ไขการประเมินเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถแก้ไขการประเมินได้ กรุณาลองใหม่"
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
      await deletePatientAssessment(patientId, deleteTarget._id);

      setAssessments((previous) =>
        previous.filter((item) => item._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
      setMessage("ลบการประเมินเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถลบการประเมินได้ กรุณาลองใหม่"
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
      icon={<ClipboardList size={20} />}
      title="การประเมินผู้ป่วย"
      subtitle="บันทึกการตรวจและแผนการรักษาของคุณ"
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
            เพิ่มการประเมิน
          </Button>
        </>
      }
    >
      <div className="space-y-3">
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
          <div>
            <label
              className={fieldLabel(darkMode)}
              htmlFor="assessment-visit-date"
            >
              วันที่ตรวจ (ไม่บังคับ, ค่าเริ่มต้น = วันนี้)
            </label>
            <input
              id="assessment-visit-date"
              type="datetime-local"
              value={form.visitDate}
              onChange={(event) =>
                handleFormChange("visitDate", event.target.value)
              }
              className={`mt-1 ${field(darkMode)}`}
            />
          </div>

          <div>
            <label
              className={fieldLabel(darkMode)}
              htmlFor="assessment-complaint"
            >
              อาการสำคัญ (chiefComplaint) *
            </label>
            <textarea
              id="assessment-complaint"
              value={form.chiefComplaint}
              onChange={(event) =>
                handleFormChange("chiefComplaint", event.target.value)
              }
              rows={2}
              maxLength={500}
              required
              className={`mt-1 ${field(darkMode)}`}
            />
          </div>

          <div>
            <label
              className={fieldLabel(darkMode)}
              htmlFor="assessment-diagnosis"
            >
              การวินิจฉัย (diagnosis) *
            </label>
            <textarea
              id="assessment-diagnosis"
              value={form.diagnosis}
              onChange={(event) =>
                handleFormChange("diagnosis", event.target.value)
              }
              rows={2}
              maxLength={1000}
              required
              className={`mt-1 ${field(darkMode)}`}
            />
          </div>

          <div>
            <label className={fieldLabel(darkMode)} htmlFor="assessment-plan">
              แผนการรักษา (ไม่บังคับ)
            </label>
            <textarea
              id="assessment-plan"
              value={form.plan}
              onChange={(event) => handleFormChange("plan", event.target.value)}
              rows={2}
              maxLength={2000}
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
          <StatePanel variant="loading" message="กำลังโหลดการประเมิน..." />
        ) : assessments.length === 0 ? (
          <StatePanel
            variant="empty"
            title="ยังไม่มีการประเมิน"
            message="เพิ่มการประเมินครั้งแรกเพื่อเริ่มบันทึกการตรวจของผู้ป่วยรายนี้"
          />
        ) : (
          <ul className="space-y-3">
            {assessments.map((assessment) => (
              <li
                key={assessment._id}
                className={`border p-4 ${radii.control} ${surfaceMuted(
                  darkMode
                )} ${border(darkMode)}`}
              >
                {editingId === assessment._id ? (
                  <div className="space-y-3">
                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-visit-${assessment._id}`}
                      >
                        วันที่ตรวจ
                      </label>
                      <input
                        id={`edit-visit-${assessment._id}`}
                        type="datetime-local"
                        value={editForm.visitDate}
                        onChange={(event) =>
                          handleEditChange("visitDate", event.target.value)
                        }
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-complaint-${assessment._id}`}
                      >
                        อาการสำคัญ *
                      </label>
                      <textarea
                        id={`edit-complaint-${assessment._id}`}
                        value={editForm.chiefComplaint}
                        onChange={(event) =>
                          handleEditChange("chiefComplaint", event.target.value)
                        }
                        rows={2}
                        maxLength={500}
                        required
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-diagnosis-${assessment._id}`}
                      >
                        การวินิจฉัย *
                      </label>
                      <textarea
                        id={`edit-diagnosis-${assessment._id}`}
                        value={editForm.diagnosis}
                        onChange={(event) =>
                          handleEditChange("diagnosis", event.target.value)
                        }
                        rows={2}
                        maxLength={1000}
                        required
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-plan-${assessment._id}`}
                      >
                        แผนการรักษา
                      </label>
                      <textarea
                        id={`edit-plan-${assessment._id}`}
                        value={editForm.plan}
                        onChange={(event) =>
                          handleEditChange("plan", event.target.value)
                        }
                        rows={2}
                        maxLength={2000}
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSaveEdit(assessment._id)}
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
                      <p className={`text-xs ${text.muted(darkMode)}`}>
                        ตรวจเมื่อ {formatDate(assessment.visitDate)}
                      </p>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(assessment)}
                          className={`inline-flex items-center gap-1 rounded-md text-xs font-medium hover:underline ${focusRing(
                            darkMode
                          )} ${
                            darkMode ? "text-blue-400" : "text-blue-600"
                          }`}
                        >
                          <Pencil size={13} />
                          แก้ไข
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(assessment)}
                          className={`inline-flex items-center gap-1 rounded-md text-xs font-medium hover:underline ${focusRing(
                            darkMode
                          )} ${dangerText(darkMode)}`}
                        >
                          <Trash2 size={13} />
                          ลบ
                        </button>
                      </div>
                    </div>

                    <dl className="mt-2 space-y-1.5 text-sm">
                      <div>
                        <dt className={`inline font-medium ${text.muted(darkMode)}`}>
                          อาการสำคัญ:{" "}
                        </dt>
                        <dd className={`inline whitespace-pre-line ${text.primary(darkMode)}`}>
                          {assessment.chiefComplaint}
                        </dd>
                      </div>

                      <div>
                        <dt className={`inline font-medium ${text.muted(darkMode)}`}>
                          การวินิจฉัย:{" "}
                        </dt>
                        <dd className={`inline whitespace-pre-line ${text.primary(darkMode)}`}>
                          {assessment.diagnosis}
                        </dd>
                      </div>

                      {assessment.plan && (
                        <div>
                          <dt
                            className={`inline font-medium ${text.muted(darkMode)}`}
                          >
                            แผนการรักษา:{" "}
                          </dt>
                          <dd
                            className={`inline whitespace-pre-line ${text.primary(darkMode)}`}
                          >
                            {assessment.plan}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="ลบการประเมินนี้?"
        message="ข้อมูลการประเมินจะถูกลบถาวรและไม่สามารถกู้คืนได้"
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
