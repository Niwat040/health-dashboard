import { useState } from "react";
import { useHealth } from "../context/HealthContext";
import { useTheme } from "../context/ThemeContext";

import {
  SectionTitle,
  Card,
  Button,
  Input,
  Badge,
  EmptyState
} from "../components/ui";


export default function HealthRecords() {

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH")
  }

  const { darkMode } = useTheme();


  const {
    records,
    loading,
    addRecord,
    updateRecord,
    deleteRecord
  } = useHealth();



  const [form, setForm] = useState({

    date: "",
    weight: "",
    bmi: "",
    bloodPressure: "",
    bloodSugar: "",
    heartRate: ""

  });

  const [editingId, setEditingId] = useState(null);



  const handleChange = (e) => {

    setForm({

      ...form,

      [e.target.name]: e.target.value

    });

  };

  const startEdit = (record) => {
    setEditingId(record._id);

    setForm({
      date: record.date.slice(0, 10),
      weight: record.weight,
      bmi: record.bmi,
      bloodPressure: record.bloodPressure,
      bloodSugar: record.bloodSugar,
      heartRate: record.heartRate
    });
  };

  const resetForm = () => {
    setEditingId(null);

    setForm({
      date: "",
      weight: "",
      bmi: "",
      bloodPressure: "",
      bloodSugar: "",
      heartRate: ""
    });
  };

  const getStatus = (value, type) => {

    if (type === "bmi") {

      if (value >= 18.5 && value <= 24.9) {
        return "Normal";
      }

      return "Check";

    }


    if (type === "bloodSugar") {

      if (value < 100) {
        return "Normal";
      }

      return "High";

    }


    if (type === "heartRate") {

      if (value >= 60 && value <= 100) {
        return "Normal";
      }

      return "Check";

    }


    return "Normal";

  };




  const submit = async (e) => {
    e.preventDefault();

    if (
      !form.date ||
      !form.weight ||
      !form.bmi ||
      !form.bloodPressure ||
      !form.bloodSugar ||
      !form.heartRate
    ) {
      alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    const data = {
      date: form.date,
      weight: Number(form.weight),
      bmi: Number(form.bmi),
      bloodPressure: Number(form.bloodPressure),
      bloodSugar: Number(form.bloodSugar),
      heartRate: Number(form.heartRate)
    };

    if (editingId) {
      await updateRecord(editingId, data);
    } else {
      await addRecord(data);
    }

    resetForm();
  };




  return (

    <div className="space-y-6">


      <SectionTitle
        title="Health Records"
        subtitle="Track and manage your health information"
      />



      {/* Add Form */}


      <Card>


        <h2 className="text-xl font-bold mb-4">
          {editingId ? "Edit Health Record" : "Add Health Record"}
        </h2>




        <form

          onSubmit={submit}

          className="
            grid
            grid-cols-1
            md:grid-cols-3
            gap-4
          "

        >



          {
            [
              ["date", "Date", "date"],
              ["weight", "Weight (kg)", "number"],
              ["bmi", "BMI", "number"],
              ["bloodPressure", "Blood Pressure", "number"],
              ["bloodSugar", "Blood Sugar", "number"],
              ["heartRate", "Heart Rate", "number"]

            ].map(item => (


              <Input

                key={item[0]}
                type={item[2]}
                name={item[0]}
                value={form[item[0]]}
                onChange={handleChange}
                placeholder={item[1]}

              />


            ))

          }




          <div className="flex gap-2">

            <Button type="submit">
              {editingId ? "Update Record" : "Add Record"}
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







      {/* Table */}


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
                <th className="p-3">Weight</th>
                <th className="p-3">BMI</th>
                <th className="p-3">BP</th>
                <th className="p-3">Sugar</th>
                <th className="p-3">Heart</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) :records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6">
                    <EmptyState message="No health records found." />
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr
                    key={record._id}
                    className={`
                border-t
                text-center
                ${darkMode
                        ? "border-zinc-700 text-white"
                        : "border-slate-200 text-zinc-900"
                      }
              `}
                  >
                    <td className="p-3">
                      {formatDate(record.date)}
                    </td>

                    <td className="p-3">
                      {record.weight}
                    </td>

                    <td className="p-3">
                      <div>{record.bmi}</div>
                      <Badge>
                        {getStatus(record.bmi, "bmi")}
                      </Badge>
                    </td>

                    <td className="p-3">
                      {record.bloodPressure}
                    </td>

                    <td className="p-3">
                      <div>{record.bloodSugar}</div>
                      <Badge>
                        {getStatus(record.bloodSugar, "bloodSugar")}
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

                        <Button
                          onClick={() => startEdit(record)}
                        >
                          Edit
                        </Button>

                        <Button
                          className="bg-red-500 hover:bg-red-600"
                          onClick={() => deleteRecord(record._id)}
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