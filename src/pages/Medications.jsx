import { useState, useCallback } from "react";
import { useMedication } from "../context/MedicationContext";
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


export default function Medications() {

    const { darkMode } = useTheme();


    const {
        medications,
        loading,
        addMedication,
        deleteMedication,
        updateMedication
    } = useMedication();



    const [form, setForm] = useState({

        name: "",
        dose: "",
        time: "",
        status: "Active"

    });

    const [editingId, setEditingId] = useState(null);

    const [medicationToDelete, setMedicationToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const closeDeleteModal = useCallback(() => {
        if (deleting) return;
        setMedicationToDelete(null);
    }, [deleting]);

    const handleConfirmDelete = async () => {
        if (!medicationToDelete || deleting) return;

        setDeleting(true);

        try {
            await deleteMedication(medicationToDelete._id);
            setMedicationToDelete(null);
        } catch (error) {
            console.error("Delete medication error:", error);
            window.alert("Failed to delete the medication. Please try again.");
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
            name: item.name,
            dose: item.dose,
            time: item.time,
            status: item.status
        });
    };

    const resetForm = () => {
        setEditingId(null);

        setForm({
            name: "",
            dose: "",
            time: "",
            status: "Active"
        });
    };




    const handleSubmit = async (e) => {

        e.preventDefault();

        if (
            !form.name ||
            !form.dose ||
            !form.time
        ) {
            alert("กรุณากรอกข้อมูลยาให้ครบ");
            return;
        }

        try {

            if (editingId) {
                await updateMedication(editingId, form);
            } else {
                await addMedication(form);
            }

            resetForm();

        } catch (error) {

            console.error("Failed to save medication:", error);
            alert("ไม่สามารถบันทึกข้อมูลยาได้");

        }
    };




    return (

        <div className="space-y-6">



            <SectionTitle
                title="Medications"
                subtitle="Manage your current medications"
            />

            {/* Add Medication */}

            <Card>

                <h2 className="text-xl font-bold mb-4">
                    {editingId ? "Edit Medication" : "Add Medication"}
                </h2>

                <form

                    onSubmit={handleSubmit}

                    className="
                        grid
                        grid-cols-1
                        md:grid-cols-5
                        gap-4
                    "
                >
                    <Input
                        name="name"
                        placeholder="Medication Name"
                        value={form.name}
                        onChange={handleChange}
                    />
                    <Input
                        name="dose"
                        placeholder="Dose"
                        value={form.dose}
                        onChange={handleChange}
                    />
                    <Input
                        type="time"
                        name="time"
                        value={form.time}
                        onChange={handleChange}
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
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                        <option value="Stopped">Stopped</option>
                    </select>

                    <div className="flex gap-2">

                        <Button type="submit">
                            {editingId ? "Update Medication" : "Add Medication"}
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

            {/* Medication List */}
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
                                <th className="p-3">Name</th>
                                <th className="p-3">Dose</th>
                                <th className="p-3">Time</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {medications.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-6 text-center">
                                        <EmptyState message="No medication records found." />
                                    </td>
                                </tr>
                            ) : (
                                medications.map((item) => (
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
                                        <td className="p-3">{item.name}</td>
                                        <td className="p-3">{item.dose}</td>
                                        <td className="p-3">{item.time}</td>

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
                                                    onClick={() => setMedicationToDelete(item)}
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
                isOpen={Boolean(medicationToDelete)}
                title="Delete Medication?"
                message="Are you sure you want to delete this medication? This action cannot be undone."
                confirmText="Delete Medication"
                cancelText="Cancel"
                danger
                loading={deleting}
                onConfirm={handleConfirmDelete}
                onCancel={closeDeleteModal}
            />
        </div>

    );

}