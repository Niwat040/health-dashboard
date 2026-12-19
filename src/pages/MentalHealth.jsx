import { useState }
    from "react";
import { useMentalHealth }
    from "../context/MentalHealthContext";

import { useLanguage }
    from "../context/LanguageContext";

import { getMoodLabel }
    from "../utils/moodLabel";

import MentalHealthSummaryCard
    from "../components/MentalHealthSummaryCard";

import MentalHealthTrendChart
    from "../components/MentalHealthTrendChart";

import MoodSummaryCard
    from "../components/MoodSummaryCard";

import {
    Card,
    SectionTitle,
    Input,
    Button
} from "../components/ui";


export default function MentalHealth() {

    const { t } = useLanguage();

    const {
        mentalRecords,
        loading,
        addMentalRecord,
        updateMentalRecord,
        deleteMentalRecord
    } = useMentalHealth();



    const [form, setForm] = useState({

        phq9: "",
        st5: "",
        mood: ""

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
            phq9: record.phq9,
            st5: record.st5,
            mood: record.mood
        });

    };


    const resetForm = () => {

        setEditingId(null);

        setForm({
            phq9: "",
            st5: "",
            mood: ""
        });

    };




    const handleSubmit = async () => {

        if (
            form.phq9 === "" ||
            form.st5 === "" ||
            form.mood.trim() === ""
        ) {
            alert("Please complete all fields.");
            return;
        }


        const phq9 = Number(form.phq9);
        const st5 = Number(form.st5);


        if (phq9 < 0 || phq9 > 27) {
            alert("PHQ-9 score must be between 0 and 27.");
            return;
        }


        if (st5 < 0 || st5 > 15) {
            alert("ST-5 score must be between 0 and 15.");
            return;
        }


        try {

            const data = {
                phq9,
                st5,
                mood: form.mood
            };


            if (editingId) {

                await updateMentalRecord(
                    editingId,
                    data
                );

            } else {

                await addMentalRecord({
                    ...data,
                    date: new Date().toISOString()
                });

            }
            resetForm();

        } catch (error) {

            console.error(
                "Failed to save mental health record:",
                error
            );

            alert("Failed to save the mental health record.");

        }

    };


    return (
        <div className="p-4 md:p-6 space-y-6">
            <SectionTitle

                title="Mental Health"

                subtitle="Assess and monitor your mental health."

            />
            <MentalHealthSummaryCard />

            <MentalHealthTrendChart />

            <MoodSummaryCard />

            {/* Assessment Form */}
            <Card className="space-y-4">
                <h2 className="text-xl font-bold">
                    Mental Assessment
                </h2>

                <Input

                    type="number"

                    name="phq9"

                    value={form.phq9}

                    onChange={handleChange}

                    placeholder="PHQ-9 Score"

                />

                <Input

                    type="number"

                    name="st5"

                    value={form.st5}

                    onChange={handleChange}

                    placeholder="ST-5 Score"

                />

                <Input

                    type="text"

                    name="mood"

                    value={form.mood}

                    onChange={handleChange}

                    placeholder="Today's mood"

                />

                <div className="flex gap-2">

                    <Button onClick={handleSubmit}>
                        {editingId ? "Update Record" : "Save Record"}
                    </Button>
                    {editingId && (

                        <Button onClick={resetForm}>
                            Cancel
                        </Button>

                    )}
                </div>
            </Card>

            {/* History */}
            <Card>

                <SectionTitle
                    title="Mental Health History"
                    subtitle="Previous assessment records"
                />

                {
                    loading
                        ?
                        <p className="text-slate-500">
                            Loading...
                        </p>

                        :

                        mentalRecords.length === 0
                            ?
                            <p className="text-slate-500">
                                No assessment records available.
                            </p>

                            :

                            mentalRecords.map(record => (

                                <div
                                    key={record._id}
                                    className="
                            border-b
                            py-4
                            grid
                            grid-cols-1
                            md:grid-cols-4
                            gap-2
                        "
                                >

                                    <p>
                                        PHQ-9 : {record.phq9}
                                    </p>

                                    <p>
                                        ST-5 : {record.st5}
                                    </p>

                                    <p>
                                        Mood : {getMoodLabel(record.mood, t)}
                                    </p>

                                    <div className="flex gap-2">

                                        <Button
                                            onClick={() => startEdit(record)}
                                        >
                                            Edit
                                        </Button>

                                        <Button
                                            className="bg-red-500 hover:bg-red-600"
                                            onClick={() =>
                                                deleteMentalRecord(record._id)
                                            }
                                        >
                                            Delete
                                        </Button>

                                    </div>

                                </div>

                            ))
                }

            </Card>




        </div >

    );

}
