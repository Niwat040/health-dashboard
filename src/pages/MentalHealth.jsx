import { useMemo, useState, useCallback } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  Brain,
  PlusCircle,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { useMentalHealth } from "../context/MentalHealthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { calculateMentalLevel } from "../utils/mentalHealthRule";
import { getMoodLabel } from "../utils/moodLabel";
import { ConfirmModal } from "../components/ui";
import StatePanel from "../components/doctor/StatePanel";
import {
  border,
  container,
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

const MOOD_OPTIONS = [
  { value: "Happy", labelTh: "มีความสุข / อารมณ์ดี", labelEn: "Happy" },
  { value: "Calm", labelTh: "สงบ / ผ่อนคลาย", labelEn: "Calm" },
  { value: "Neutral", labelTh: "เฉยๆ / ปกติ", labelEn: "Neutral" },
  { value: "Stressed", labelTh: "เครียด / กดดัน", labelEn: "Stressed" },
  { value: "Anxious", labelTh: "วิตกกังวล", labelEn: "Anxious" },
  { value: "Sad", labelTh: "เศร้า / หดหู่", labelEn: "Sad" }
];

const initialForm = {
  date: new Date().toISOString().split("T")[0],
  phq9: "",
  st5: "",
  mood: "Neutral"
};

function formatShortDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function formatDateByLang(dateValue, isEn) {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString(isEn ? "en-GB" : "th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit"
  });
}

function toInputDate(dateValue) {
  if (!dateValue) return new Date().toISOString().split("T")[0];
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split("T")[0];
  return d.toISOString().split("T")[0];
}

export default function MentalHealth() {
  const { darkMode } = useTheme();
  const { t, language } = useLanguage();
  const isEn = language === "en";

  const {
    mentalRecords,
    loading,
    error,
    addMentalRecord,
    updateMentalRecord,
    deleteMentalRecord
  } = useMentalHealth();

  const [form, setForm] = useState({ ...initialForm });
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const sortedAsc = useMemo(() => {
    return [...mentalRecords].sort(
      (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
    );
  }, [mentalRecords]);

  const sortedDesc = useMemo(() => [...sortedAsc].reverse(), [sortedAsc]);
  const latest = sortedAsc.length > 0 ? sortedAsc[sortedAsc.length - 1] : null;
  const mentalStatus = latest ? calculateMentalLevel(latest) : null;

  const chartData = useMemo(() => {
    return sortedAsc.map((r) => ({
      label: formatShortDate(r.date),
      phq9: Number.isFinite(Number(r.phq9)) ? Number(r.phq9) : null,
      st5: Number.isFinite(Number(r.st5)) ? Number(r.st5) : null
    }));
  }, [sortedAsc]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm({
      date: new Date().toISOString().split("T")[0],
      phq9: "",
      st5: "",
      mood: "Neutral"
    });
    setEditingId(null);
  };

  const handleEdit = (rec) => {
    setEditingId(rec._id);
    setStatusMsg(null);
    setForm({
      date: toInputDate(rec.date),
      phq9: rec.phq9 ?? "",
      st5: rec.st5 ?? "",
      mood: rec.mood || "Neutral"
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
      phq9: Number(form.phq9),
      st5: Number(form.st5),
      mood: form.mood
    };

    try {
      if (editingId) {
        await updateMentalRecord(editingId, payload);
        setStatusMsg({
          type: "success",
          text: isEn
            ? "Mental health assessment updated."
            : "อัปเดตผลการประเมินสุขภาพจิตเรียบร้อยแล้ว"
        });
      } else {
        await addMentalRecord(payload);
        setStatusMsg({
          type: "success",
          text: isEn
            ? "Mental health assessment saved."
            : "บันทึกผลการประเมินสุขภาพจิตเรียบร้อยแล้ว"
        });
      }
      resetForm();
    } catch (err) {
      console.error("Save mental health record error:", err);
      setStatusMsg({
        type: "error",
        text:
          err.response?.data?.message ||
          (isEn
            ? "Failed to save mental health record."
            : "ไม่สามารถบันทึกข้อมูลสุขภาพจิตได้")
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
      await deleteMentalRecord(recordToDelete._id);
      if (editingId === recordToDelete._id) resetForm();
      setRecordToDelete(null);
      setStatusMsg({
        type: "success",
        text: isEn ? "Assessment deleted." : "ลบรายการประเมินเรียบร้อยแล้ว"
      });
    } catch (err) {
      console.error("Delete mental health record error:", err);
      setStatusMsg({
        type: "error",
        text:
          err.response?.data?.message ||
          (isEn ? "Failed to delete record." : "ไม่สามารถลบรายการได้")
      });
    } finally {
      setDeleting(false);
    }
  };

  const gridColor = darkMode ? "#27272a" : "#e2e8f0";
  const axisColor = darkMode ? "#a1a1aa" : "#64748b";
  const tooltipStyle = {
    backgroundColor: darkMode ? "#18181b" : "#ffffff",
    borderColor: darkMode ? "#3f3f46" : "#e2e8f0",
    borderRadius: "0.75rem",
    fontSize: "12px",
    color: darkMode ? "#f4f4f5" : "#0f172a"
  };

  return (
    <div className={`${container} space-y-6`}>
      {/* Header */}
      <header
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="flex items-center gap-3">
          <div className={iconTile(darkMode, "h-11 w-11")} aria-hidden="true">
            <Brain size={22} />
          </div>
          <div>
            <h1 className={`text-xl sm:text-2xl font-bold ${text.primary(darkMode)}`}>
              {isEn ? "Mental Health" : "สุขภาพจิต (Mental Health)"}
            </h1>
            <p className={`text-xs sm:text-sm ${text.muted(darkMode)}`}>
              {isEn
                ? "Track PHQ-9 (0–27) and ST-5 (0–15) separately · For self-monitoring only, not a medical diagnosis."
                : "บันทึกและติดตามคะแนน PHQ-9 (0–27) และ ST-5 (0–15) แยกกัน · เพื่อการติดตามตนเอง ไม่ใช่การวินิจฉัยโรค"}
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

      {/* Assessment Form */}
      <section
        aria-label={isEn ? "Mental Health Assessment Form" : "ฟอร์มบันทึกผลประเมินสุขภาพจิต"}
        className={`border p-5 sm:p-6 shadow-sm ${radii.card} ${surface(darkMode)}`}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className={sectionTitle(darkMode)}>
            {editingId
              ? isEn
                ? "Edit Assessment"
                : "แก้ไขผลการประเมิน"
              : isEn
                ? "Record Mental Health Assessment"
                : "บันทึกผลการประเมินสุขภาพจิต"}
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
                {isEn ? "Assessment Date" : "วันที่ประเมิน"}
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
                {isEn ? "PHQ-9 Score (0–27)" : "คะแนน PHQ-9 (0–27)"}
              </span>
              <input
                type="number"
                min="0"
                max="27"
                name="phq9"
                value={form.phq9}
                onChange={handleChange}
                required
                placeholder="0 – 27"
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "ST-5 Score (0–15)" : "คะแนน ST-5 (0–15)"}
              </span>
              <input
                type="number"
                min="0"
                max="15"
                name="st5"
                value={form.st5}
                onChange={handleChange}
                required
                placeholder="0 – 15"
                className={field(darkMode)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={fieldLabel(darkMode)}>
                {isEn ? "Mood" : "อารมณ์โดยรวม"}
              </span>
              <select
                name="mood"
                value={form.mood}
                onChange={handleChange}
                className={field(darkMode)}
              >
                {MOOD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {isEn ? opt.labelEn : opt.labelTh}
                  </option>
                ))}
              </select>
            </label>
          </div>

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
                    ? "Update Assessment"
                    : "บันทึกการแก้ไข"
                  : isEn
                    ? "Save Assessment"
                    : "บันทึกผลประเมิน"}
            </span>
          </button>
        </form>
      </section>

      {/* Summary & Side-by-side Doctor-style Charts */}
      {loading ? (
        <StatePanel
          variant="loading"
          message={isEn ? "Loading mental health records..." : "กำลังโหลดข้อมูลสุขภาพจิต..."}
        />
      ) : error ? (
        <StatePanel variant="error" title={error} message="" />
      ) : !latest ? (
        <StatePanel
          variant="empty"
          title={isEn ? "No mental health records yet" : "ยังไม่มีประวัติการประเมินสุขภาพจิต"}
          message={
            isEn
              ? "Record your PHQ-9 and ST-5 scores above to start tracking."
              : "บันทึกคะแนน PHQ-9 และ ST-5 ด้านบนเพื่อเริ่มติดตามแนวโน้มของคุณ"
          }
        />
      ) : (
        <>
          <section
            className={`border p-5 sm:p-6 shadow-sm space-y-5 ${radii.card} ${surface(
              darkMode
            )}`}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                  {isEn ? "Latest PHQ-9 (0–27)" : "PHQ-9 ล่าสุด (0–27)"}
                </p>
                <p className={`mt-1.5 text-2xl font-bold ${text.primary(darkMode)}`}>
                  {latest.phq9}
                  <span className={`ml-1 text-xs font-normal ${text.muted(darkMode)}`}>
                    / 27
                  </span>
                </p>
                <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "Assessed:" : "วันที่ประเมิน:"}{" "}
                  {formatDateByLang(latest.date, isEn)}
                </p>
              </div>

              <div
                className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                  {isEn ? "Latest ST-5 (0–15)" : "ST-5 ล่าสุด (0–15)"}
                </p>
                <p className={`mt-1.5 text-2xl font-bold ${text.primary(darkMode)}`}>
                  {latest.st5}
                  <span className={`ml-1 text-xs font-normal ${text.muted(darkMode)}`}>
                    / 15
                  </span>
                </p>
                <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "Assessed:" : "วันที่ประเมิน:"}{" "}
                  {formatDateByLang(latest.date, isEn)}
                </p>
              </div>

              <div
                className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`text-xs font-medium ${text.muted(darkMode)}`}>
                  {isEn ? "Overall Level & Mood" : "ภาพรวมตามเกณฑ์ระบบ & อารมณ์"}
                </p>
                <p className={`mt-1.5 text-base font-bold ${text.primary(darkMode)}`}>
                  {mentalStatus?.levelKey ? t(mentalStatus.levelKey) : "—"}
                </p>
                <p className={`mt-1 text-xs ${text.muted(darkMode)}`}>
                  {isEn ? "Mood:" : "อารมณ์:"} {getMoodLabel(latest.mood, t)}
                </p>
              </div>
            </div>

            {mentalStatus?.descriptionKey && (
              <p className={`text-xs leading-relaxed ${text.muted(darkMode)}`}>
                {t(mentalStatus.descriptionKey)}
              </p>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              {/* PHQ-9 Chart */}
              <div
                className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                  {isEn ? "PHQ-9 Score Trend (0–27)" : "แนวโน้มคะแนน PHQ-9 (0–27)"}
                </p>
                <div className="h-52 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" debounce={200}>
                    <AreaChart
                      data={chartData}
                      margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="mhPageFillPhq9" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.55} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke={gridColor}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <YAxis
                        domain={[0, 27]}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <Tooltip cursor={false} contentStyle={tooltipStyle} />
                      <Area
                        type="natural"
                        dataKey="phq9"
                        name="PHQ-9"
                        stroke="#3b82f6"
                        fill="url(#mhPageFillPhq9)"
                        strokeWidth={2}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* ST-5 Chart */}
              <div
                className={`rounded-2xl border p-4 ${border(darkMode)} ${surfaceMuted(
                  darkMode
                )}`}
              >
                <p className={`mb-3 text-xs font-semibold ${text.primary(darkMode)}`}>
                  {isEn ? "ST-5 Score Trend (0–15)" : "แนวโน้มคะแนน ST-5 (0–15)"}
                </p>
                <div className="h-52 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" debounce={200}>
                    <AreaChart
                      data={chartData}
                      margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="mhPageFillSt5" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.55} />
                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke={gridColor}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <YAxis
                        domain={[0, 15]}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                      />
                      <Tooltip cursor={false} contentStyle={tooltipStyle} />
                      <Area
                        type="natural"
                        dataKey="st5"
                        name="ST-5"
                        stroke="#ec4899"
                        fill="url(#mhPageFillSt5)"
                        strokeWidth={2}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>

          {/* Assessment History */}
          <section
            className={`border p-5 sm:p-6 shadow-sm space-y-4 ${radii.card} ${surface(
              darkMode
            )}`}
          >
            <h2 className={sectionTitle(darkMode)}>
              {isEn
                ? `Assessment History (${sortedDesc.length})`
                : `ประวัติการประเมินทั้งหมด (${sortedDesc.length} รายการ)`}
            </h2>

            <div className="space-y-2.5">
              {sortedDesc.map((rec) => (
                <div
                  key={rec._id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${border(
                    darkMode
                  )} ${surfaceMuted(darkMode)}`}
                >
                  <div className="space-y-1">
                    <p className={`text-sm font-semibold ${text.primary(darkMode)}`}>
                      {formatDateByLang(rec.date, isEn)}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className={text.muted(darkMode)}>
                        PHQ-9: <strong className={text.primary(darkMode)}>{rec.phq9}</strong>
                      </span>
                      <span className={text.muted(darkMode)}>
                        ST-5: <strong className={text.primary(darkMode)}>{rec.st5}</strong>
                      </span>
                      <span className={text.muted(darkMode)}>
                        {isEn ? "Mood:" : "อารมณ์:"}{" "}
                        <strong className={text.primary(darkMode)}>
                          {getMoodLabel(rec.mood, t)}
                        </strong>
                      </span>
                    </div>
                  </div>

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
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(recordToDelete)}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title={isEn ? "Delete Assessment" : "ยืนยันการลบผลการประเมิน"}
        message={
          isEn
            ? "Are you sure you want to delete this mental health record?"
            : "คุณแน่ใจหรือไม่ว่าต้องการลบผลการประเมินสุขภาพจิตรายการนี้?"
        }
        confirmText={isEn ? "Delete" : "ลบข้อมูล"}
        cancelText={isEn ? "Cancel" : "ยกเลิก"}
      />
    </div>
  );
}
