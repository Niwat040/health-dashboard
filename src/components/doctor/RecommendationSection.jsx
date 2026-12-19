import { useEffect, useState } from "react";
import { Lightbulb, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";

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
  createPatientRecommendation,
  deletePatientRecommendation,
  getPatientAssessments,
  getPatientRecommendations,
  updatePatientRecommendation
} from "../../services/doctorService";
import SectionCard from "./SectionCard";
import StatePanel from "./StatePanel";
import StatusBanner from "./StatusBanner";

const CATEGORIES = [
  { value: "medication", label: "ยา" },
  { value: "lifestyle", label: "วิถีชีวิต" },
  { value: "diet", label: "อาหาร" },
  { value: "exercise", label: "การออกกำลังกาย" },
  { value: "follow-up", label: "การติดตามผล" },
  { value: "other", label: "อื่น ๆ" }
];

const STATUS_FILTERS = [
  { value: "active", label: "ใช้งาน" },
  { value: "archived", label: "เก็บเข้าคลัง" },
  { value: "all", label: "ทั้งหมด" }
];

const EMPTY_FORM = {
  title: "",
  detail: "",
  category: "other",
  assessment: ""
};

const categoryLabel = (value) =>
  CATEGORIES.find((item) => item.value === value)?.label || value;

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

export default function RecommendationSection({ patientId }) {
  const { darkMode } = useTheme();

  const [status, setStatus] = useState("active");
  const [recommendations, setRecommendations] = useState([]);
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

    getPatientRecommendations(patientId, { status })
      .then((data) => {
        if (cancelled) return;

        setRecommendations(
          Array.isArray(data.recommendations) ? data.recommendations : []
        );
        setError("");
        setForbidden(false);
      })
      .catch((requestError) => {
        if (cancelled) return;

        setRecommendations([]);
        setForbidden(requestError.response?.status === 403);
        setError(
          requestError.response?.data?.message ||
            "ไม่สามารถโหลดคำแนะนำได้ กรุณาลองใหม่"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [patientId, status, reloadKey]);

  // รายการ assessment ใช้เป็นตัวเลือกอ้างอิง (ไม่บังคับ)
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
        title: form.title.trim(),
        detail: form.detail.trim(),
        category: form.category
      };

      if (form.assessment) {
        payload.assessment = form.assessment;
      }

      await createPatientRecommendation(patientId, payload);

      setForm(EMPTY_FORM);
      setShowForm(false);
      setMessage("เพิ่มคำแนะนำเรียบร้อยแล้ว");

      if (status === "active" || status === "all") {
        const data = await getPatientRecommendations(patientId, { status });
        setRecommendations(
          Array.isArray(data.recommendations) ? data.recommendations : []
        );
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถเพิ่มคำแนะนำได้ กรุณาลองใหม่"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (recommendation) => {
    setEditingId(recommendation._id);
    setEditForm({
      title: recommendation.title || "",
      detail: recommendation.detail || "",
      category: recommendation.category || "other",
      assessment: recommendation.assessment || ""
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
      const updated = await updatePatientRecommendation(patientId, id, {
        title: editForm.title.trim(),
        detail: editForm.detail.trim(),
        category: editForm.category
      });

      setRecommendations((previous) =>
        previous.map((item) => (item._id === id ? updated : item))
      );
      setEditingId(null);
      setMessage("แก้ไขคำแนะนำเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถแก้ไขคำแนะนำได้ กรุณาลองใหม่"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (recommendation) => {
    const nextStatus =
      recommendation.status === "archived" ? "active" : "archived";

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updatePatientRecommendation(
        patientId,
        recommendation._id,
        { status: nextStatus }
      );

      if (status === "all") {
        setRecommendations((previous) =>
          previous.map((item) =>
            item._id === recommendation._id ? updated : item
          )
        );
      } else {
        setRecommendations((previous) =>
          previous.filter((item) => item._id !== recommendation._id)
        );
      }

      setMessage(
        nextStatus === "archived"
          ? "เก็บคำแนะนำเข้าคลังแล้ว"
          : "เปิดใช้งานคำแนะนำอีกครั้งแล้ว"
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถเปลี่ยนสถานะคำแนะนำได้ กรุณาลองใหม่"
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
      await deletePatientRecommendation(patientId, deleteTarget._id);

      setRecommendations((previous) =>
        previous.filter((item) => item._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
      setMessage("ลบคำแนะนำเรียบร้อยแล้ว");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "ไม่สามารถลบคำแนะนำได้ กรุณาลองใหม่"
      );
    } finally {
      setDeleting(false);
    }
  };

  const renderAssessmentOptions = () =>
    assessments.map((assessment) => (
      <option key={assessment._id} value={assessment._id}>
        {formatDate(assessment.visitDate)} — {assessment.diagnosis}
      </option>
    ));

  const formWrapper = `mt-4 space-y-3 border p-4 ${radii.control} ${surfaceMuted(
    darkMode
  )} ${border(darkMode)}`;

  return (
    <SectionCard
      icon={<Lightbulb size={20} />}
      title="คำแนะนำสำหรับผู้ป่วย"
      subtitle="คำแนะนำที่คุณสร้างให้ผู้ป่วยรายนี้"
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
            เพิ่มคำแนะนำ
          </Button>
        </>
      }
    >
      <div
        role="group"
        aria-label="กรองตามสถานะคำแนะนำ"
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
          <div>
            <label className={fieldLabel(darkMode)} htmlFor="recommendation-title">
              หัวข้อ *
            </label>
            <input
              id="recommendation-title"
              type="text"
              value={form.title}
              onChange={(event) => handleFormChange("title", event.target.value)}
              maxLength={200}
              required
              className={`mt-1 ${field(darkMode)}`}
            />
          </div>

          <div>
            <label className={fieldLabel(darkMode)} htmlFor="recommendation-detail">
              รายละเอียด *
            </label>
            <textarea
              id="recommendation-detail"
              value={form.detail}
              onChange={(event) => handleFormChange("detail", event.target.value)}
              rows={3}
              maxLength={2000}
              required
              className={`mt-1 ${field(darkMode)}`}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                className={fieldLabel(darkMode)}
                htmlFor="recommendation-category"
              >
                หมวดหมู่
              </label>
              <select
                id="recommendation-category"
                value={form.category}
                onChange={(event) =>
                  handleFormChange("category", event.target.value)
                }
                className={`mt-1 ${field(darkMode)}`}
              >
                {CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className={fieldLabel(darkMode)}
                htmlFor="recommendation-assessment"
              >
                อ้างอิงการประเมิน (ไม่บังคับ)
              </label>
              <select
                id="recommendation-assessment"
                value={form.assessment}
                onChange={(event) =>
                  handleFormChange("assessment", event.target.value)
                }
                className={`mt-1 ${field(darkMode)}`}
              >
                <option value="">ไม่ระบุ</option>
                {renderAssessmentOptions()}
              </select>
            </div>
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
          <StatePanel variant="loading" message="กำลังโหลดคำแนะนำ..." />
        ) : recommendations.length === 0 ? (
          <StatePanel
            variant="empty"
            title="ไม่มีคำแนะนำในสถานะนี้"
            message="เปลี่ยนตัวกรองสถานะ หรือเพิ่มคำแนะนำใหม่ให้ผู้ป่วยรายนี้"
          />
        ) : (
          <ul className="space-y-3">
            {recommendations.map((recommendation) => (
              <li
                key={recommendation._id}
                className={`border p-4 ${radii.control} ${surfaceMuted(
                  darkMode
                )} ${border(darkMode)}`}
              >
                {editingId === recommendation._id ? (
                  <div className="space-y-3">
                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-rec-title-${recommendation._id}`}
                      >
                        หัวข้อ *
                      </label>
                      <input
                        id={`edit-rec-title-${recommendation._id}`}
                        type="text"
                        value={editForm.title}
                        onChange={(event) =>
                          handleEditChange("title", event.target.value)
                        }
                        maxLength={200}
                        required
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-rec-detail-${recommendation._id}`}
                      >
                        รายละเอียด *
                      </label>
                      <textarea
                        id={`edit-rec-detail-${recommendation._id}`}
                        value={editForm.detail}
                        onChange={(event) =>
                          handleEditChange("detail", event.target.value)
                        }
                        rows={3}
                        maxLength={2000}
                        required
                        className={`mt-1 ${field(darkMode)}`}
                      />
                    </div>

                    <div>
                      <label
                        className={fieldLabel(darkMode)}
                        htmlFor={`edit-rec-category-${recommendation._id}`}
                      >
                        หมวดหมู่
                      </label>
                      <select
                        id={`edit-rec-category-${recommendation._id}`}
                        value={editForm.category}
                        onChange={(event) =>
                          handleEditChange("category", event.target.value)
                        }
                        className={`mt-1 ${field(darkMode)}`}
                      >
                        {CATEGORIES.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSaveEdit(recommendation._id)}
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
                          {recommendation.title}
                        </p>
                        <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                          {categoryLabel(recommendation.category)} ·{" "}
                          {formatDate(recommendation.createdAt)} ·{" "}
                          {recommendation.status === "archived"
                            ? "เก็บเข้าคลัง"
                            : "ใช้งาน"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(recommendation)}
                          className={`inline-flex items-center gap-1 rounded-md text-xs font-medium hover:underline ${focusRing(
                            darkMode
                          )} ${darkMode ? "text-blue-400" : "text-blue-600"}`}
                        >
                          <Pencil size={13} />
                          แก้ไข
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleStatus(recommendation)}
                          className={`rounded-md text-xs font-medium hover:underline disabled:opacity-50 ${focusRing(
                            darkMode
                          )} ${
                            darkMode ? "text-amber-400" : "text-amber-600"
                          }`}
                        >
                          {recommendation.status === "archived"
                            ? "เปิดใช้งาน"
                            : "เก็บเข้าคลัง"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(recommendation)}
                          className={`inline-flex items-center gap-1 rounded-md text-xs font-medium hover:underline ${focusRing(
                            darkMode
                          )} ${dangerText(darkMode)}`}
                        >
                          <Trash2 size={13} />
                          ลบ
                        </button>
                      </div>
                    </div>

                    <p
                      className={`mt-2 whitespace-pre-line text-sm ${text.primary(
                        darkMode
                      )}`}
                    >
                      {recommendation.detail}
                    </p>

                    {recommendation.assessment && (
                      <p className={`mt-2 text-xs ${text.subtle(darkMode)}`}>
                        อ้างอิงการประเมิน: {recommendation.assessment}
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
        title="ลบคำแนะนำนี้?"
        message="คำแนะนำจะถูกลบถาวรและไม่สามารถกู้คืนได้"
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
