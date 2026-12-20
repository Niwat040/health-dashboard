import { useState, useCallback, useMemo } from "react";
import {
  FileHeart,
  PlusCircle,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowUpDown
} from "lucide-react";
import { useHealth } from "../context/HealthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { ConfirmModal } from "../components/ui";
import StatePanel from "../components/doctor/StatePanel";
import {
  border,
  container,
  divider,
  field,
  fieldLabel,
  focusRing,
  iconTile,
  radii,
  sectionTitle,
  surface,
  surfaceMuted,
  text
} from "../design/designTokens";

const initialForm = {
  date: "",
  weight: "",
  bmi: "",
  systolicBP: "",
  diastolicBP: "",
  bloodSugar: "",
  bloodSugarType: "FBS",
  heartRate: ""
};

function isValidNumber(v) {
  return v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
}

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

function toInputDate(dateValue) {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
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

export default function HealthRecords() {
  const { darkMode } = useTheme();
  const { language } = useLanguage();
  const isEn = language === "en";

  const {
    records,
    loading,
    error,
    addRecord,
    updateRecord,
    deleteRecord
  } = useHealth();

  const [form, setForm] = useState({ ...initialForm });
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [sortOrder, setSortOrder] = useState("desc");

  const sortedRecords = useMemo(() => {
    const list = [...records].sort((a, b) => {
      const timeA = new Date(a.date || 0).getTime();
      const timeB = new Date(b.date || 0).getTime();
      return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
    });
    return list;
  }, [records, sortOrder]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingId(null);
  };

  const handleEdit = (rec) => {
    setEditingId(rec._id);
    setStatusMsg(null);
    setForm({
      date: toInputDate(rec.date),
      weight: rec.weight ?? "",
      bmi: rec.bmi ?? "",
      systolicBP: rec.systolicBP ?? "",
      diastolicBP: rec.diastolicBP ?? "",
      bloodSugar: rec.bloodSugar ?? "",
      bloodSugarType: rec.bloodSugarType || "FBS",
      heartRate: rec.heartRate ?? ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setStatusMsg(null);
    setSubmitting(true);

    const payload = {
      date: form.date || new Date().toISOString().split("T")[0],
      weight: form.weight !== "" ? Number(form.weight) : undefined,
      bmi: form.bmi !== "" ? Number(form.bmi) : undefined,
      systolicBP: form.systolicBP !== "" ? Number(form.systolicBP) : undefined,
      diastolicBP: form.diastolicBP !== "" ? Number(form.diastolicBP) : undefined,
      bloodPressure:
        form.systolicBP !== "" && form.diastolicBP !== ""
          ? `${form.systolicBP}/${form.diastolicBP}`
          : undefined,
      bloodSugar: form.bloodSugar !== "" ? Number(form.bloodSugar) : undefined,
      bloodSugarType: form.bloodSugar !== "" ? form.bloodSugarType || "FBS" : undefined,
      heartRate: form.heartRate !== "" ? Number(form.heartRate) : undefined
    };

    try {
      if (editingId) {
        await updateRecord(editingId, payload);
        setStatusMsg({
          type: "success",
          text: isEn ? "Health record updated." : "อัปเดตข้อมูลสุขภาพเรียบร้อยแล้ว"
        });
      } else {
        await addRecord(payload);
        setStatusMsg({
          type: "success",
          text: isEn ? "Health record added." : "บันทึกข้อมูลสุขภาพเรียบร้อยแล้ว"
        });
      }
      resetForm();
    } catch (err) {
      console.error("Save health record error:", err);
      setStatusMsg({
        type: "error",
        text:
          err.response?.data?.message ||
          (isEn ? "Failed to save health record." : "ไม่สามารถบันทึกข้อมูลสุขภาพได้")
      });
    } finally {
      setSubmitting(false);
    }
  };

  const closeDeleteModal = useCallback(() => {
    if (deleting) return;
    setRecordToDelete(null);
  }, [deleting]);

  const handleConfirmDelete = async () => {
    if (!recordToDelete || deleting) return;
    setDeleting(true);
    setStatusMsg(null);

    try {
      await deleteRecord(recordToDelete._id);
      if (editingId === recordToDelete._id) {
        resetForm();
      }
      setRecordToDelete(null);
      setStatusMsg({
        type: "success",
        text: isEn ? "Health record deleted." : "ลบข้อมูลสุขภาพเรียบร้อยแล้ว"
      });
    } catch (err) {
      console.error("Delete health record error:", err);
      setStatusMsg({
        type: "error",
        text:
          err.response?.data?.message ||
          (isEn ? "Failed to delete health record." : "ไม่สามารถลบข้อมูลสุขภาพได้")
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={`${container} space-y-6`}>
      {/* Header */}
      <header
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex items-center gap-3">
          <div className={iconTile(darkMode, "h-11 w-11")} aria-hidden="true">
            <FileHeart size={22} />
          </div>
          <div>
            <h1 className={`text-xl sm:text-2xl font-bold ${text.primary(darkMode)}`}>
              {isEn ? "Health Records" : "บันทึกข้อมูลสุขภาพ (Health Records)"}
            </h1>
            <p className={`text-xs sm:text-sm ${text.muted(darkMode)}`}>
              {isEn
                ? "Record and manage your physical health measurements."
                : "บันทึก แก้ไข และดูประวัติข้อมูลสุขภาพกายของคุณ"}
            </p>
          </div>
        </div>
      </header>

      {/* Status Banner */}
      {statusMsg && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            statusMsg.type === "error"
              ? darkMode
                ? "border-red-500/40 bg-red-500/10 text-red-300"
                : "border-red-200 bg-red-50 text-red-700"
              : darkMode
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          <span className="inline-flex items-center gap-2 font-medium">
            {statusMsg.type === "error" ? (
              <AlertCircle size={16} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} aria-hidden="true" />
            )}
            {statusMsg.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            aria-label={isEn ? "Close" : "ปิด"}
            className="opacity-70 hover:opacity-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Add / Edit Form */}
      <section
        aria-label={isEn ? "Add or Edit Health Record" : "ฟอร์มบันทึกข้อมูลสุขภาพ"}
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className={sectionTitle(darkMode)}>
            {editingId
              ? isEn
                ? "Edit Health Record"
                : "แก้ไขข้อมูลสุขภาพ"
              : isEn
                ? "Add New Health Record"
                : "เพิ่มบันทึกข้อมูลสุขภาพใหม่"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${border(
                darkMode
              )} ${text.muted(darkMode)}`}
            >
              <X size={14} aria-hidden="true" />
              <span>{isEn ? "Cancel Edit" : "ยกเลิกการแก้ไข"}</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "Date" : "วันที่บันทึก"}
              </span>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "Weight (kg)" : "น้ำหนัก (kg)"}
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                name="weight"
                value={form.weight}
                onChange={handleChange}
                placeholder="65.0"
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "BMI (kg/m²)" : "ดัชนีมวลกาย BMI (kg/m²)"}
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                name="bmi"
                value={form.bmi}
                onChange={handleChange}
                placeholder="22.5"
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "Heart Rate (bpm)" : "อัตราการเต้นหัวใจ (bpm)"}
              </span>
              <input
                type="number"
                min="0"
                name="heartRate"
                value={form.heartRate}
                onChange={handleChange}
                placeholder="75"
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "Systolic BP (SBP, mmHg)" : "ความดันตัวบน SBP (mmHg)"}
              </span>
              <input
                type="number"
                min="0"
                name="systolicBP"
                value={form.systolicBP}
                onChange={handleChange}
                placeholder="120"
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "Diastolic BP (DBP, mmHg)" : "ความดันตัวล่าง DBP (mmHg)"}
              </span>
              <input
                type="number"
                min="0"
                name="diastolicBP"
                value={form.diastolicBP}
                onChange={handleChange}
                placeholder="80"
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "Blood Sugar Type" : "ชนิดน้ำตาลในเลือด"}
              </span>
              <select
                name="bloodSugarType"
                value={form.bloodSugarType}
                onChange={handleChange}
                className={field(darkMode)}
              >
                <option value="FBS">FBS ({isEn ? "Fasting" : "อดอาหาร"})</option>
                <option value="RBS">RBS ({isEn ? "Random" : "สุ่ม"})</option>
                <option value="PPBS">PPBS ({isEn ? "Post-meal" : "หลังอาหาร"})</option>
                <option value="HbA1c">HbA1c (%)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn
                  ? `Blood Sugar (${form.bloodSugarType === "HbA1c" ? "%" : "mg/dL"})`
                  : `ค่าน้ำตาลในเลือด (${form.bloodSugarType === "HbA1c" ? "%" : "mg/dL"})`}
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                name="bloodSugar"
                value={form.bloodSugar}
                onChange={handleChange}
                placeholder={form.bloodSugarType === "HbA1c" ? "5.6" : "95"}
                className={field(darkMode)}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50 ${focusRing(
                darkMode
              )}`}
            >
              <PlusCircle size={17} aria-hidden="true" />
              <span>
                {submitting
                  ? isEn
                    ? "Saving..."
                    : "กำลังบันทึก..."
                  : editingId
                    ? isEn
                      ? "Update Record"
                      : "บันทึกการแก้ไข"
                    : isEn
                      ? "Save Record"
                      : "บันทึกข้อมูล"}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Records List */}
      <section
        aria-label={isEn ? "Health Record History" : "ประวัติข้อมูลสุขภาพ"}
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className={sectionTitle(darkMode)}>
            {isEn
              ? `Record History (${sortedRecords.length})`
              : `ประวัติทั้งหมด (${sortedRecords.length} รายการ)`}
          </h2>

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
        </div>

        {loading ? (
          <StatePanel
            variant="loading"
            message={isEn ? "Loading health records..." : "กำลังโหลดข้อมูลสุขภาพ..."}
          />
        ) : error ? (
          <StatePanel variant="error" title={error} message="" />
        ) : sortedRecords.length === 0 ? (
          <div
            className={`rounded-xl border p-8 text-center ${border(darkMode)} ${surfaceMuted(
              darkMode
            )}`}
          >
            <p className={`text-sm font-medium ${text.primary(darkMode)}`}>
              {isEn ? "No health records yet" : "ยังไม่มีประวัติข้อมูลสุขภาพ"}
            </p>
            <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
              {isEn
                ? "Use the form above to add your first health record."
                : "กรอกฟอร์มด้านบนเพื่อเพิ่มบันทึกสุขภาพรายการแรกของคุณ"}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className={`border-b text-xs uppercase ${divider(darkMode)} ${text.muted(darkMode)}`}>
                    <th className="py-2.5 pr-3 font-semibold">{isEn ? "Date" : "วันที่"}</th>
                    <th className="py-2.5 px-3 font-semibold">{isEn ? "Weight" : "น้ำหนัก"}</th>
                    <th className="py-2.5 px-3 font-semibold">BMI</th>
                    <th className="py-2.5 px-3 font-semibold">{isEn ? "Blood Pressure" : "ความดันโลหิต"}</th>
                    <th className="py-2.5 px-3 font-semibold">{isEn ? "Blood Sugar" : "น้ำตาลในเลือด"}</th>
                    <th className="py-2.5 px-3 font-semibold">{isEn ? "Heart Rate" : "ชีพจร"}</th>
                    <th className="py-2.5 pl-3 text-right font-semibold">{isEn ? "Actions" : "จัดการ"}</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${divider(darkMode)}`}>
                  {sortedRecords.map((rec) => (
                    <tr key={rec._id}>
                      <td className={`py-3 pr-3 font-medium ${text.primary(darkMode)}`}>
                        {formatDateByLang(rec.date, isEn)}
                      </td>
                      <td className={`py-3 px-3 ${text.primary(darkMode)}`}>
                        {isValidNumber(rec.weight) ? `${Number(rec.weight).toFixed(1)} kg` : "—"}
                      </td>
                      <td className={`py-3 px-3 ${text.primary(darkMode)}`}>
                        {isValidNumber(rec.bmi) ? Number(rec.bmi).toFixed(1) : "—"}
                      </td>
                      <td className={`py-3 px-3 ${text.primary(darkMode)}`}>
                        {formatBP(rec)}
                      </td>
                      <td className={`py-3 px-3 ${text.primary(darkMode)}`}>
                        {formatSugar(rec)}
                      </td>
                      <td className={`py-3 px-3 ${text.primary(darkMode)}`}>
                        {isValidNumber(rec.heartRate) ? `${Number(rec.heartRate)} bpm` : "—"}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEdit(rec)}
                            aria-label={isEn ? "Edit" : "แก้ไข"}
                            className={`rounded-lg border p-1.5 transition ${border(
                              darkMode
                            )} ${text.primary(darkMode)} hover:bg-blue-500/10`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRecordToDelete(rec)}
                            aria-label={isEn ? "Delete" : "ลบ"}
                            className="rounded-lg border border-red-500/30 p-1.5 text-red-500 transition hover:bg-red-500/10"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {sortedRecords.map((rec) => (
                <div
                  key={rec._id}
                  className={`rounded-xl border p-4 space-y-2.5 ${border(darkMode)} ${surfaceMuted(
                    darkMode
                  )}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                      {formatDateByLang(rec.date, isEn)}
                    </span>
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(rec)}
                        className={`rounded-lg border p-1.5 ${border(darkMode)} ${text.primary(
                          darkMode
                        )}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecordToDelete(rec)}
                        className="rounded-lg border border-red-500/30 p-1.5 text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className={text.muted(darkMode)}>{isEn ? "Weight: " : "น้ำหนัก: "}</span>
                      <strong className={text.primary(darkMode)}>
                        {isValidNumber(rec.weight) ? `${Number(rec.weight).toFixed(1)} kg` : "—"}
                      </strong>
                    </div>
                    <div>
                      <span className={text.muted(darkMode)}>BMI: </span>
                      <strong className={text.primary(darkMode)}>
                        {isValidNumber(rec.bmi) ? Number(rec.bmi).toFixed(1) : "—"}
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
                    <div>
                      <span className={text.muted(darkMode)}>{isEn ? "HR: " : "ชีพจร: "}</span>
                      <strong className={text.primary(darkMode)}>
                        {isValidNumber(rec.heartRate) ? `${Number(rec.heartRate)} bpm` : "—"}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <ConfirmModal
        isOpen={Boolean(recordToDelete)}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title={isEn ? "Delete Health Record" : "ยืนยันการลบข้อมูลสุขภาพ"}
        message={
          isEn
            ? "Are you sure you want to delete this health record? This action cannot be undone."
            : "คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลสุขภาพรายการนี้? การกระทำนี้ไม่สามารถย้อนกลับได้"
        }
        confirmText={isEn ? "Delete" : "ลบข้อมูล"}
        cancelText={isEn ? "Cancel" : "ยกเลิก"}
      />
    </div>
  );
}
