import { useCallback, useState } from "react";
import { useAppointment } from "../context/AppointmentContext";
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


export default function Appointments() {

  const { darkMode } = useTheme();


  const {
    appointments,
    loading,
    addAppointment,
    updateAppointment,
    deleteAppointment
  } = useAppointment();





  const [form, setForm] = useState({

    doctor: "",
    date: "",
    time: "",
    place: "",
    status: "Upcoming"

  });

  const [editingId, setEditingId] = useState(null);


  const [appointmentToDelete, setAppointmentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const closeDeleteModal = useCallback(() => {
    if (deleting) return;
    setAppointmentToDelete(null);
  }, [deleting]);

  const handleConfirmDelete = async () => {
    if (!appointmentToDelete || deleting) return;

    setDeleting(true);

    try {
      await deleteAppointment(appointmentToDelete._id);
      setAppointmentToDelete(null);
    } catch (error) {
      console.error("Delete appointment error:", error);
      window.alert("Failed to delete the appointment. Please try again.");
    } finally {
      setDeleting(false);
    }
  };


  const handleChange = (e) => {

    setForm({

      ...form,

      [e.target.name]: e.target.value

    });

  };

  const startEdit = (item) => {

    setEditingId(item._id);

    setForm({
      doctor: item.doctor,
      date: item.date,
      time: item.time,
      place: item.place,
      status: item.status
    });

  };

  const resetForm = () => {

    setEditingId(null);

    setForm({
      doctor: "",
      date: "",
      time: "",
      place: "",
      status: "Upcoming"
    });

  };





  const submit = async (e) => {

    e.preventDefault();

    if (
      !form.doctor ||
      !form.date ||
      !form.time ||
      !form.place
    ) {
      alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    try {

      if (editingId) {
        await updateAppointment(editingId, form);
      } else {
        await addAppointment(form);
      }

      resetForm();

    } catch (error) {

      console.error("Failed to save appointment:", error);
      alert("ไม่สามารถบันทึกข้อมูลนัดหมายได้");

    }
  };




  return (

    <div className="space-y-6">


      <SectionTitle
        title="Appointments"
        subtitle="Manage your upcoming appointments"
      />






      {/* Add Appointment */}


      <Card >


        <h2 className="text-xl font-bold mb-4">
          {editingId ? "Edit Appointment" : "Add Appointment"}
        </h2>




        <form

          onSubmit={submit}

          className="
            grid
            grid-cols-1
            md:grid-cols-2
            gap-4
          "

        >



          <Input
            name="doctor"
            value={form.doctor}
            onChange={handleChange}
            placeholder="Doctor name"
          />



          <Input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
          />



          <Input
            type="time"
            name="time"
            value={form.time}
            onChange={handleChange}
          />



          <Input
            name="place"
            value={form.place}
            onChange={handleChange}
            placeholder="Hospital / Clinic"
          />




          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className={`
            border
            p-3
            rounded-lg
            outline-none
            ${darkMode
                ? "bg-zinc-900 text-white border-zinc-600"
                : "bg-white text-zinc-900 border-slate-300"
              }
                `}
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>




          <div className="flex gap-2">

            <Button type="submit">
              {editingId ? "Update Appointment" : "Save Appointment"}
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

      {/* Appointment List */}
      <Card>
        {appointments.length === 0 ? (
          <EmptyState message="No appointments available." />
        ) : (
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
                  <th className="p-3">Doctor</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Place</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((item) => (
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
                    <td className="p-3">{item.doctor}</td>
                    <td className="p-3">{item.date}</td>
                    <td className="p-3">{item.time}</td>
                    <td className="p-3">{item.place}</td>

                    <td className="p-3">
                      <Badge>{item.status}</Badge>
                    </td>

                    <td className="p-3">

                      <div className="flex justify-center gap-2">

                        <Button
                          onClick={() => startEdit(item)}
                        >
                          Edit
                        </Button>

                        <Button
                          className="bg-red-500 hover:bg-red-600"
                          onClick={() => setAppointmentToDelete(item)}
                        >
                          Delete
                        </Button>

                      </div>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <ConfirmModal
        isOpen={Boolean(appointmentToDelete)}
        title="Delete Appointment?"
        message="Are you sure you want to delete this appointment? This action cannot be undone."
        confirmText="Delete Appointment"
        cancelText="Cancel"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
      />
    </div>

  );

}