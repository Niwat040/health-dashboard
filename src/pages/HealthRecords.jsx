
import { useState, useCallback } from "react";
import { useHealth } from "../context/HealthContext";
import { useTheme } from "../context/ThemeContext";


import {
  SectionTitle,
  Card,
  Button,
  Input,
  Badge,
  EmptyState,
  ConfirmModal
} from "../components/ui";

const initialForm = {
  date: "",
  weight: "",
  bmi: "",
  bloodPressure: "",
  systolicBP: "",
  diastolicBP: "",
  bloodSugar: "",
  bloodSugarType: "",
  heartRate: ""
};

export default function HealthRecords() {
  const { darkMode } = useTheme();

  const {
    records,
    loading,
    addRecord,
    updateRecord,
    deleteRecord
  } = useHealth();

  const [form, setForm] = useState({ ...initialForm });
  const [editingId, setEditingId] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const closeDeleteModal = useCallback(() => {
    if (deleting) return;
    setRecordToDelete(null);
  }, [deleting]);

  const handleConfirmDelete = async () => {
    if (!recordToDelete || deleting) return;

    setDeleting(true);

    try {
      await deleteRecord(recordToDelete._id);
      setRecordToDelete(null);
    } catch (error) {
      console.error("Delete health record error:", error);
      window.alert(
        "Failed to delete the health record. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  const inputClass = "box-border block h-11 w-full min-w-0 max-w-full";

  const selectClass = `
    box-border block h-11 w-full min-w-0 max-w-full
    rounded-xl border px-3
    outline-none focus:ring-2 focus:ring-blue-500
    transition-colors
    ${darkMode
      ? "bg-zinc-900 text-white border-zinc-600"
      : "bg-white text-zinc-900 border-slate-300"
    }
  `;

  const labelClass = `
    mb-2 block text-sm font-medium
    ${darkMode ? "text-zinc-200" : "text-slate-700"}
  `;

  const formatDate = (dateString) => {
    if (!dateString) return "-";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const startEdit = (record) => {
    setEditingId(record._id);

    setForm({
      date: record.date ? record.date.slice(0, 10) : "",
      weight: record.weight ?? "",
      bmi: record.bmi ?? "",
      bloodPressure: record.bloodPressure ?? "",
      systolicBP: record.systolicBP ?? "",
      diastolicBP: record.diastolicBP ?? "",
      bloodSugar: record.bloodSugar ?? "",
      bloodSugarType: record.bloodSugarType ?? "",
      heartRate: record.heartRate ?? ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ ...initialForm });
  };

  const getStatus = (value, type) => {
    if (value === "" || value === null || value === undefined) {
      return "Check";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) return "Check";

    if (type === "bmi") {
      return number >= 18.5 && number <= 24.9
        ? "Normal"
        : "Check";
    }

    if (type === "heartRate") {
      return number >= 60 && number <= 100
        ? "Normal"
        : "Check";
    }

    return "Check";
  };

  const submit = async (e) => {
    e.preventDefault();

    if (
      !form.date ||
      form.weight === "" ||
      form.bmi === "" ||
      form.bloodSugar === "" ||
      form.heartRate === ""
    ) {
      alert(
        "Please complete the date, weight, BMI, blood sugar, and heart rate fields."
      );
      return;
    }

    const hasLegacyBP = form.bloodPressure !== "";
    const hasSystolicBP = form.systolicBP !== "";
    const hasDiastolicBP = form.diastolicBP !== "";

    if (
      !hasLegacyBP &&
      !(hasSystolicBP && hasDiastolicBP)
    ) {
      alert(
        "Enter the legacy blood pressure value or both systolic and diastolic values."
      );
      return;
    }

    if (hasSystolicBP !== hasDiastolicBP) {
      alert(
        "Please enter both systolic and diastolic blood pressure values."
      );
      return;
    }

    if (
      hasSystolicBP &&
      hasDiastolicBP &&
      Number(form.systolicBP) <= Number(form.diastolicBP)
    ) {
      alert(
        "Systolic blood pressure must be greater than diastolic blood pressure."
      );
      return;
    }

    const data = {
      date: form.date,
      weight: Number(form.weight),
      bmi: Number(form.bmi),
      bloodSugar: Number(form.bloodSugar),
      heartRate: Number(form.heartRate)
    };

    if (hasLegacyBP) {
      data.bloodPressure = Number(form.bloodPressure);
    }

    if (hasSystolicBP && hasDiastolicBP) {
      data.systolicBP = Number(form.systolicBP);
      data.diastolicBP = Number(form.diastolicBP);
    }

    if (form.bloodSugarType) {
      data.bloodSugarType = form.bloodSugarType;
    }

    try {
      if (editingId) {
        await updateRecord(editingId, data);
      } else {
        await addRecord(data);
      }

      resetForm();
    } catch (error) {
      console.error("Save health record error:", error);
      alert(
        "Failed to save the health record. Please check the data and try again."
      );
    }
  };

  const getBloodPressureDisplay = (record) => {
    const hasSystolic =
      record.systolicBP !== undefined &&
      record.systolicBP !== null &&
      record.systolicBP !== "";

    const hasDiastolic =
      record.diastolicBP !== undefined &&
      record.diastolicBP !== null &&
      record.diastolicBP !== "";

    if (hasSystolic && hasDiastolic) {
      return `${record.systolicBP}/${record.diastolicBP} mmHg`;
    }

    if (
      record.bloodPressure !== undefined &&
      record.bloodPressure !== null &&
      record.bloodPressure !== ""
    ) {
      return `${record.bloodPressure} (legacy value)`;
    }

    return "Incomplete data";
  };

  const sugarTypeLabels = {
    FBS: "FBS - Fasting Blood Sugar",
    RBS: "RBS - Random Blood Sugar",
    PPBS: "PPBS - Postprandial Blood Sugar",
    HbA1c: "HbA1c - Glycated Hemoglobin"
  };

  return (
    <div className="min-w-0 space-y-6">
      <SectionTitle
        title="Health Records"
        subtitle="Record and track your health measurements."
      />

      <Card>
        <h2 className="mb-6 text-xl font-bold">
          {editingId ? "Edit Health Record" : "Add Health Record"}
        </h2>

        <form onSubmit={submit} className="min-w-0">
          <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            <div className="min-w-0">
              <label className={labelClass}>Record Date</label>
              <Input
                className={inputClass}
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
              />
            </div>

            <div className="min-w-0">
              <label className={labelClass}>Weight (kg)</label>
              <Input
                className={inputClass}
                type="number"
                min="1"
                step="any"
                name="weight"
                value={form.weight}
                onChange={handleChange}
                placeholder="e.g. 68"
              />
            </div>

            <div className="min-w-0">
              <label className={labelClass}>Body Mass Index (BMI)</label>
              <Input
                className={inputClass}
                type="number"
                min="1"
                step="any"
                name="bmi"
                value={form.bmi}
                onChange={handleChange}
                placeholder="e.g. 24.5"
              />
            </div>

            <div className="min-w-0">
              <label className={labelClass}>
                Systolic Blood Pressure (SBP) · mmHg
              </label>
              <Input
                className={inputClass}
                type="number"
                min="1"
                step="1"
                name="systolicBP"
                value={form.systolicBP}
                onChange={handleChange}
                placeholder="e.g. 120"
              />
            </div>

            <div className="min-w-0">
              <label className={labelClass}>
                Diastolic Blood Pressure (DBP) · mmHg
              </label>
              <Input
                className={inputClass}
                type="number"
                min="1"
                step="1"
                name="diastolicBP"
                value={form.diastolicBP}
                onChange={handleChange}
                placeholder="e.g. 80"
              />
            </div>

            <div className="min-w-0">
              <label className={labelClass}>
                Legacy Blood Pressure
              </label>
              <Input
                className={inputClass}
                type="number"
                min="1"
                step="any"
                name="bloodPressure"
                value={form.bloodPressure}
                onChange={handleChange}
                placeholder="For legacy records only"
              />
            </div>

            <div className="min-w-0">
              <label className={labelClass}>
                Blood Sugar
              </label>
              <Input
                className={inputClass}
                type="number"
                min="0"
                step="any"
                name="bloodSugar"
                value={form.bloodSugar}
                onChange={handleChange}
                placeholder="Enter the test result"
              />
            </div>

            <div className="min-w-0">
              <label className={labelClass}>Blood Sugar Test Type</label>
              <select
                name="bloodSugarType"
                value={form.bloodSugarType}
                onChange={handleChange}
                className={selectClass}
              >
                <option value="">Select test type</option>
                <option value="FBS">FBS - Fasting Blood Sugar</option>
                <option value="RBS">RBS - Random Blood Sugar</option>
                <option value="PPBS">PPBS - Postprandial Blood Sugar</option>
                <option value="HbA1c">HbA1c - Glycated Hemoglobin</option>
              </select>
            </div>

            <div className="min-w-0">
              <label className={labelClass}>Heart Rate (bpm)</label>
              <Input
                className={inputClass}
                type="number"
                min="1"
                step="1"
                name="heartRate"
                value={form.heartRate}
                onChange={handleChange}
                placeholder="e.g. 75"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="submit">
              {editingId ? "Save Changes" : "Save Record"}
            </Button>

            {editingId && (
              <Button type="button" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <p
          className={`mt-5 text-sm leading-6 ${darkMode ? "text-zinc-400" : "text-slate-500"
            }`}
        >
          Note: Legacy blood pressure values cannot replace separate
          systolic and diastolic readings. Blood sugar classification
          requires a known test type.
        </p>
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-bold">
          Health Records History
        </h2>

        <div className="min-w-0 overflow-x-auto">
          <table
            className={`w-full min-w-[850px] ${darkMode ? "text-white" : "text-zinc-900"
              }`}
          >
            <thead
              className={
                darkMode
                  ? "bg-zinc-800 text-white"
                  : "bg-slate-100 text-zinc-900"
              }
            >
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Weight (kg)</th>
                <th className="p-3">BMI</th>
                <th className="p-3">Blood Pressure</th>
                <th className="p-3">Blood Sugar</th>
                <th className="p-3">Heart Rate</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center">
                    Loading records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6">
                    <EmptyState message="No health records found." />
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr
                    key={record._id}
                    className={`border-t text-center ${darkMode
                      ? "border-zinc-700"
                      : "border-slate-200"
                      }`}
                  >
                    <td className="p-3 whitespace-nowrap">
                      {formatDate(record.date)}
                    </td>

                    <td className="p-3">{record.weight}</td>

                    <td className="p-3">
                      <div>{record.bmi}</div>
                      <Badge>{getStatus(record.bmi, "bmi")}</Badge>
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      {getBloodPressureDisplay(record)}
                    </td>

                    <td className="p-3">
                      <div>{record.bloodSugar}</div>
                      <Badge>
                        {sugarTypeLabels[record.bloodSugarType] ||
                          "Type not specified"}
                      </Badge>
                    </td>

                    <td className="p-3">
                      <div>{record.heartRate}</div>
                      <Badge>
                        {getStatus(record.heartRate, "heartRate")}
                      </Badge>
                    </td>

                    <td className="p-3">
                      <div className="flex justify-center gap-2">
                        <Button onClick={() => startEdit(record)}>
                          Edit
                        </Button>

                        <Button
                          className="bg-red-500 hover:bg-red-600"
                          onClick={() => setRecordToDelete(record)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <ConfirmModal
        isOpen={Boolean(recordToDelete)}
        title="Delete Health Record?"
        message="Are you sure you want to delete this health record? This action cannot be undone."
        confirmText="Delete Record"
        cancelText="Cancel"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
      />
    </div>
  );
}
