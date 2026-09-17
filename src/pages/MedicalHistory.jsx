import { useState } from "react";
import { useMedical } from "../context/MedicalContext";
import { useTheme } from "../context/ThemeContext";

import {
  SectionTitle,
  Card,
  Button,
  Input,
  EmptyState
} from "../components/ui";


export default function MedicalHistory() {

  const { darkMode } = useTheme();


  const {
    history,
    loading,
    addHistory,
    updateHistory,
    deleteHistory
  } = useMedical();




  const [form, setForm] = useState({

    date: "",
    disease: "",
    doctor: "",
    note: ""

  });

  const [editingId, setEditingId] = useState(null);





  const handleChange = (e) => {

    setForm({

      ...form,

      [e.target.name]: e.target.value

    });

  };

  const startEdit = (item) => {

    setEditingId(item._id);

    setForm({
      date: item.date,
      disease: item.disease,
      doctor: item.doctor,
      note: item.note || ""
    });

  };


  const resetForm = () => {

    setEditingId(null);

    setForm({
      date: "",
      disease: "",
      doctor: "",
      note: ""
    });

  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !form.date ||
      !form.disease ||
      !form.doctor
    ) {
      alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    try {

      if (editingId) {

        await updateHistory(editingId, form);

      } else {

        await addHistory(form);

      }

      resetForm();

    } catch (error) {

      console.error("Failed to save medical history:", error);
      alert("ไม่สามารถบันทึกประวัติการรักษาได้");

    }

  };



  return (

    <div className="space-y-6">



      <SectionTitle
        title="Medical History"
        subtitle="Track your diagnosis and treatment history"
      />

      {/* Add History */}
      <Card >
        <h2 className="text-xl font-bold mb-4">
          {editingId ? "Edit Medical History" : "Add Medical History"}
        </h2>
        <form

          onSubmit={handleSubmit}

          className="
            grid
            grid-cols-1
            md:grid-cols-2
            gap-4
          "
        >
          <Input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
          />

          <Input
            name="disease"
            value={form.disease}
            onChange={handleChange}
            placeholder="Disease"
          />

          <Input
            name="doctor"
            value={form.doctor}
            onChange={handleChange}
            placeholder="Doctor"
          />

          <textarea
            name="note"
            value={form.note}
            onChange={handleChange}
            placeholder="Treatment Note"
            rows={4}
            className={`
            w-full
            rounded-xl
            border
            px-4
            py-2
            outline-none
             focus:ring-2
            md:col-span-2
            ${darkMode
                ? "bg-zinc-900 text-white border-zinc-600 placeholder:text-slate-400"
                : "bg-white text-zinc-900 border-slate-300 placeholder:text-slate-500"
              }`}
          />

          <div className="md:col-span-2 flex gap-2">

            <Button type="submit">
              {editingId ? "Update History" : "Add History"}
            </Button>

            {editingId && (
              <Button
                type="button"
                onClick={resetForm}
              >
                Cancel
              </Button>
            )}

          </div>
        </form>
      </Card>

      {/* History List */}
      <Card>
        <div className="overflow-x-auto">
          <table
            className={`
        w-full
        min-w-[700px]
        ${darkMode ? "text-white" : "text-zinc-900"}
      `}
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
                <th className="p-3">Disease</th>
                <th className="p-3">Doctor</th>
                <th className="p-3">Note</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6">
                    <EmptyState message="No medical history found." />
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr
                    key={item._id}
                    className={`
                border-t
                text-center
                ${darkMode
                        ? "border-zinc-700 text-white"
                        : "border-slate-200 text-zinc-900"
                      }
              `}
                  >
                    <td className="p-3">{item.date}</td>

                    <td className="p-3">{item.disease}</td>

                    <td className="p-3">{item.doctor}</td>

                    <td className="p-3">{item.note}</td>

                    <td className="p-3">

                      <div className="flex justify-center gap-2">

                        <Button
                          onClick={() => startEdit(item)}
                        >
                          Edit
                        </Button>

                        <Button
                          className="bg-red-500 hover:bg-red-600"
                          onClick={() => deleteHistory(item._id)}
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
    </div>

  );

}